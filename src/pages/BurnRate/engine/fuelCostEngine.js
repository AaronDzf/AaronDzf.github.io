import { clamp, getRoadPreferencesSummary } from './burnRateModels';

// Direct JavaScript port of app/src/main/java/com/example/domain/engine/FuelCostEngine.kt
export const MPG_TO_L100_FACTOR = 235.214583;
export const LITRES_PER_US_GALLON = 3.785411784;
export const KM_PER_MILE = 1.609344;
export const IDLE_SPEED_THRESHOLD_KMH = 5.0;

export function mpgToLPer100Km(mpg) {
  if (!Number.isFinite(mpg) || mpg <= 0.1) return 8.5;
  return clamp(MPG_TO_L100_FACTOR / mpg, 1.5, 45.0);
}

export function lPer100KmToMpg(lPer100Km) {
  if (!Number.isFinite(lPer100Km) || lPer100Km <= 0.1) return 30.0;
  return MPG_TO_L100_FACTOR / lPer100Km;
}

export function lPer100KmToKmPerL(lPer100Km) {
  if (!Number.isFinite(lPer100Km) || lPer100Km <= 0.1) return 12.0;
  return 100.0 / lPer100Km;
}

export function pricePerLitreToDisplayUnit(pricePerLitre, volumeUnit) {
  return volumeUnit === 'US_GALLON'
    ? pricePerLitre * LITRES_PER_US_GALLON
    : pricePerLitre;
}

export function displayUnitPriceToPerLitre(displayPrice, volumeUnit) {
  return volumeUnit === 'US_GALLON'
    ? displayPrice / LITRES_PER_US_GALLON
    : displayPrice;
}

export function formatCurrency(amount, config) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const decimals = config.currencyCode === 'JPY' ? 0 : 2;
  return `${config.currencySymbol}${safe.toFixed(decimals)}`;
}

export function formatSignedCurrency(delta, config) {
  const safe = Number.isFinite(delta) ? delta : 0;
  const sign = safe >= 0 ? '+' : '-';
  return `${sign}${formatCurrency(Math.abs(safe), config)}`;
}

export function formatFuelUnitPrice(pricePerLitre, config, includeCode = true) {
  const unitPrice = pricePerLitreToDisplayUnit(pricePerLitre, config.fuelVolumeUnit);
  let decimals = 2;
  if (config.currencyCode === 'JPY') {
    decimals = 0;
  } else if (config.fuelVolumeUnit === 'LITRE') {
    decimals = 3;
  }
  const base = `${config.currencySymbol}${unitPrice.toFixed(decimals)}/${config.volumeShort}`;
  return includeCode ? `${base} ${config.currencyCode}` : base;
}

export function formatDistance(distanceKm, distanceUnit) {
  const value = distanceUnit === 'MILES' ? distanceKm / KM_PER_MILE : distanceKm;
  return `${value.toFixed(1)} ${distanceUnit === 'MILES' ? 'mi' : 'km'}`;
}

export function formatEfficiency(lPer100Km, efficiencyUnit) {
  if (efficiencyUnit === 'MPG_US') {
    return `${lPer100KmToMpg(lPer100Km).toFixed(1)} MPG`;
  }
  if (efficiencyUnit === 'KM_PER_L') {
    return `${lPer100KmToKmPerL(lPer100Km).toFixed(1)} km/L`;
  }
  return `${lPer100Km.toFixed(1)} L/100km`;
}

export function formatVolume(litres, volumeUnit) {
  const value = volumeUnit === 'US_GALLON' ? litres / LITRES_PER_US_GALLON : litres;
  return `${value.toFixed(2)} ${volumeUnit === 'US_GALLON' ? 'gal' : 'L'}`;
}

export function formatSpeed(speedKmh, distanceUnit) {
  const value = distanceUnit === 'MILES' ? speedKmh / KM_PER_MILE : speedKmh;
  return `${Math.round(value)} ${distanceUnit === 'MILES' ? 'mph' : 'km/h'}`;
}

export function formatDuration(minutes) {
  const rounded = Math.max(1, Math.round(minutes));
  if (rounded < 60) return `${rounded} min`;
  const hrs = Math.floor(rounded / 60);
  const rem = rounded % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

export function getCalibrationFactor(vehicle) {
  if (!vehicle || vehicle.factoryCombinedLPer100Km <= 0.1) return 1.0;
  return clamp(vehicle.calibratedLPer100Km / vehicle.factoryCombinedLPer100Km, 0.65, 1.5);
}

/**
 * Dynamic Route Fuel & Cost Equation:
 * Fuel(L) = HighwayFuel + CityFuel + IdleFuel
 * - Scales factory city & highway L/100km by the vehicle's learned calibration multiplier.
 * - Adds idle fuel burn for explicit traffic delays, urban signal wait (~0.45 min/km on city streets),
 *   and inferred crawl when avg speed < 32 km/h without an explicit traffic delay feed.
 */
export function evaluateRoutes({
  rawRoutes,
  vehicle,
  fuelPricePerLitreLocal,
  config,
  roadPreferences,
}) {
  if (!Array.isArray(rawRoutes) || rawRoutes.length === 0) return [];

  const calibrationFactor = getCalibrationFactor(vehicle);
  const effectiveCityL100 = vehicle.factoryCityLPer100Km * calibrationFactor;
  const effectiveHwyL100 = vehicle.factoryHwyLPer100Km * calibrationFactor;
  const avoidsSummary = getRoadPreferencesSummary(roadPreferences);

  const evaluated = rawRoutes.map((raw) => {
    const distanceKm = raw.distanceMeters / 1000.0;
    const durationMinutes = Math.max(1, Math.round(raw.durationSeconds / 60.0));
    const highwayFraction = clamp(raw.highwayFraction ?? 0.35, 0.0, 1.0);
    const cityFraction = 1.0 - highwayFraction;
    const hwyKm = distanceKm * highwayFraction;
    const cityKm = distanceKm * cityFraction;

    const drivingFuelLitres =
      (hwyKm * effectiveHwyL100) / 100.0 + (cityKm * effectiveCityL100) / 100.0;

    const estimatedSignalStopMin = cityKm * 0.45;
    const trafficDelaySeconds = raw.trafficDelaySeconds || 0;
    const liveTrafficWaitMin = trafficDelaySeconds / 60.0;
    const avgSpeedKmh =
      raw.durationSeconds > 0 ? distanceKm / (raw.durationSeconds / 3600.0) : 40.0;
    const inferredCrawlMin =
      trafficDelaySeconds === 0 && avgSpeedKmh < 32.0
        ? Math.min(durationMinutes * 0.18, 25.0)
        : 0.0;

    const totalIdleMin = Math.min(
      liveTrafficWaitMin + estimatedSignalStopMin + inferredCrawlMin,
      durationMinutes * 0.65
    );
    const idleFuelLitres = (totalIdleMin / 60.0) * vehicle.idleBurnLPerHour;
    const totalFuelLitres = drivingFuelLitres + idleFuelLitres;
    const totalCost = totalFuelLitres * fuelPricePerLitreLocal;
    const idleCost = idleFuelLitres * fuelPricePerLitreLocal;

    return {
      routeId: raw.routeId,
      label: raw.label,
      points: raw.points,
      distanceKm,
      durationMinutes,
      durationSeconds: raw.durationSeconds,
      highwayFraction,
      trafficDelayMinutes: Math.round(liveTrafficWaitMin + inferredCrawlMin),
      estimatedIdleMinutes: Math.round(totalIdleMin),
      estimatedFuelLitres: totalFuelLitres,
      estimatedIdleLitres: idleFuelLitres,
      estimatedCostLocal: totalCost,
      estimatedIdleCostLocal: idleCost,
      fuelPricePerLitreLocal,
      currencyCode: config.currencyCode,
      currencySymbol: config.currencySymbol,
      providerTag: raw.providerTag || 'OSRM',
      avoidsSummary,
      isHighwayHeavy: highwayFraction >= 0.45,
    };
  });

  const fastest = evaluated.reduce((best, cur) =>
    cur.durationMinutes < best.durationMinutes ? cur : best
  );
  const cheapest = evaluated.reduce((best, cur) =>
    cur.estimatedCostLocal < best.estimatedCostLocal ? cur : best
  );

  return evaluated.map((opt) => ({
    ...opt,
    isFastest: opt.routeId === fastest.routeId,
    isCheapest: opt.routeId === cheapest.routeId,
    deltaCostVsFastestLocal: opt.estimatedCostLocal - fastest.estimatedCostLocal,
    deltaMinutesVsFastest: opt.durationMinutes - fastest.durationMinutes,
  }));
}

/**
 * Computes incremental total & idle fuel burn for a single live tick.
 * Matches FuelCostEngine.calculateIncrementalFuelBurnLitres.
 */
export function calculateIncrementalFuelBurnLitres({
  deltaKm,
  deltaSeconds,
  speedKmh,
  vehicle,
}) {
  const calibrationFactor = getCalibrationFactor(vehicle);
  if (speedKmh <= IDLE_SPEED_THRESHOLD_KMH || deltaKm < 0.002) {
    const idleLitres = (deltaSeconds / 3600.0) * vehicle.idleBurnLPerHour;
    return { totalLitres: idleLitres, idleLitres };
  }
  const blendedLPer100Km =
    speedKmh >= 70.0
      ? vehicle.factoryHwyLPer100Km * calibrationFactor
      : vehicle.factoryCityLPer100Km * calibrationFactor;
  const moveLitres = (deltaKm * blendedLPer100Km) / 100.0;
  return { totalLitres: moveLitres, idleLitres: 0.0 };
}

export function haversineKm(a, b) {
  const latA = Array.isArray(a) ? a[0] : a.lat;
  const lonA = Array.isArray(a) ? a[1] : a.lon;
  const latB = Array.isArray(b) ? b[0] : b.lat;
  const lonB = Array.isArray(b) ? b[1] : b.lon;
  const r = 6371.0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(latB - latA);
  const dLon = toRad(lonB - lonA);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(latA)) * Math.cos(toRad(latB)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Returns interpolated [lat, lon] position and normalized progress along a polyline.
 */
export function interpolateAlongPolyline(points, progress) {
  if (!Array.isArray(points) || points.length === 0) return [43.6453, -79.3806];
  if (points.length === 1 || progress <= 0) return points[0];
  if (progress >= 1) return points[points.length - 1];

  const segLengths = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const len = haversineKm(points[i], points[i + 1]);
    segLengths.push(len);
    total += len;
  }
  if (total <= 0) return points[points.length - 1];

  const target = progress * total;
  let acc = 0;
  for (let i = 0; i < segLengths.length; i += 1) {
    const next = acc + segLengths[i];
    if (target <= next || i === segLengths.length - 1) {
      const frac = segLengths[i] > 0 ? (target - acc) / segLengths[i] : 0;
      const lat = points[i][0] + (points[i + 1][0] - points[i][0]) * frac;
      const lon = points[i][1] + (points[i + 1][1] - points[i][1]) * frac;
      return [lat, lon];
    }
    acc = next;
  }
  return points[points.length - 1];
}
