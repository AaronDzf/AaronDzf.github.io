import { getFuelGradeInfo } from '../engine/burnRateModels';
import { haversineKm } from '../engine/fuelCostEngine';

export const DEFAULT_ORIGIN = {
  id: 'union_station',
  title: 'Union Station',
  subtitle: 'Toronto, ON',
  lat: 43.6453,
  lon: -79.3806,
};

export const PRESET_DESTINATIONS = [
  {
    id: 'pearson',
    title: 'Pearson Airport (YYZ)',
    subtitle: 'Mississauga, ON · Highway vs. arterial',
    lat: 43.6777,
    lon: -79.6248,
  },
  {
    id: 'scarborough',
    title: 'Scarborough Town Centre',
    subtitle: 'Scarborough, ON · DVP vs. city streets',
    lat: 43.7753,
    lon: -79.2578,
  },
  {
    id: 'yorkdale',
    title: 'Yorkdale Shopping Centre',
    subtitle: 'North York, ON · Midtown routes',
    lat: 43.7254,
    lon: -79.4521,
  },
  {
    id: 'waterloo',
    title: 'University of Waterloo',
    subtitle: 'Waterloo, ON · Long-haul Hwy 401',
    lat: 43.4723,
    lon: -80.5449,
  },
];

export const PRESET_ROUTES_BY_ID = {"pearson":[{"label":"Via Gardiner Expwy & Hwy 427","distanceMeters":33239,"durationSeconds":1933,"highwayFraction":0.725,"points":[[43.64563,-79.38074],[43.64598,-79.3791],[43.64318,-79.37793],[43.64008,-79.38519],[43.63795,-79.39738],[43.63737,-79.4126],[43.6326,-79.43079],[43.63307,-79.43468],[43.63827,-79.44843],[43.63854,-79.46073],[43.63552,-79.4694],[43.62751,-79.48226],[43.61686,-79.532],[43.61467,-79.54831],[43.61567,-79.55052],[43.61885,-79.55253],[43.64695,-79.56378],[43.66998,-79.57426],[43.67193,-79.57645],[43.67238,-79.57968],[43.67091,-79.58723],[43.66149,-79.61152],[43.65336,-79.6263],[43.65008,-79.63456],[43.64948,-79.63916],[43.65514,-79.64713],[43.66561,-79.63599],[43.66625,-79.63238],[43.66454,-79.62816],[43.66766,-79.62361],[43.67399,-79.63234],[43.67849,-79.62583]],"routeId":"preset_pearson_0","providerTag":"OSRM","trafficDelaySeconds":0},{"label":"Via Queensway & South Kingsway","distanceMeters":32825,"durationSeconds":2580,"highwayFraction":0.385,"points":[[43.64563,-79.38074],[43.64598,-79.3791],[43.64318,-79.37793],[43.64008,-79.38519],[43.63795,-79.39738],[43.63737,-79.4126],[43.63265,-79.43028],[43.63307,-79.43468],[43.638,-79.44721],[43.63898,-79.45408],[43.63813,-79.46258],[43.63466,-79.47168],[43.63727,-79.47591],[43.64832,-79.48574],[43.64993,-79.48177],[43.65289,-79.48294],[43.65318,-79.48157],[43.65387,-79.48195],[43.65297,-79.48597],[43.66719,-79.49176],[43.66609,-79.49924],[43.684,-79.51137],[43.68309,-79.52286],[43.67481,-79.56118],[43.6709,-79.58666],[43.66098,-79.61226],[43.65074,-79.63214],[43.64948,-79.63916],[43.65564,-79.64728],[43.66561,-79.63599],[43.66625,-79.63238],[43.66454,-79.62816],[43.66766,-79.62361],[43.67399,-79.63234],[43.67849,-79.62583]],"routeId":"preset_pearson_1","providerTag":"OSRM","trafficDelaySeconds":0}],"yorkdale":[{"label":"Via University Ave & Avenue Rd","distanceMeters":13572,"durationSeconds":1484,"highwayFraction":0.265,"points":[[43.64563,-79.38074],[43.64587,-79.38378],[43.66034,-79.39055],[43.66178,-79.38988],[43.66548,-79.3914],[43.66641,-79.39318],[43.69056,-79.40307],[43.69165,-79.40111],[43.69656,-79.40273],[43.6975,-79.4055],[43.69876,-79.40608],[43.70271,-79.41741],[43.69908,-79.43502],[43.71203,-79.4424],[43.72582,-79.44727],[43.72567,-79.44847],[43.7276,-79.44951],[43.72639,-79.45447],[43.72631,-79.4523],[43.72544,-79.45193]],"routeId":"preset_yorkdale_0","providerTag":"OSRM","trafficDelaySeconds":0},{"label":"Via University Ave & Dufferin St","distanceMeters":14593,"durationSeconds":1580,"highwayFraction":0.0,"points":[[43.64563,-79.38074],[43.64565,-79.38357],[43.64888,-79.38552],[43.66034,-79.39055],[43.66178,-79.38988],[43.66548,-79.3914],[43.66637,-79.39316],[43.67471,-79.39658],[43.67443,-79.40019],[43.67581,-79.40255],[43.67315,-79.41436],[43.68154,-79.41767],[43.68281,-79.42027],[43.67802,-79.44308],[43.69626,-79.45074],[43.72589,-79.4573],[43.72671,-79.4545],[43.72544,-79.45193]],"routeId":"preset_yorkdale_1","providerTag":"OSRM","trafficDelaySeconds":0}],"waterloo":[{"label":"Via Highway 401 W","distanceMeters":115224,"durationSeconds":5522,"highwayFraction":0.907,"points":[[43.64563,-79.38074],[43.64318,-79.37793],[43.64008,-79.38519],[43.6326,-79.43079],[43.63854,-79.46073],[43.62751,-79.48226],[43.61467,-79.54831],[43.67051,-79.57457],[43.67134,-79.58584],[43.60438,-79.74998],[43.59798,-79.79828],[43.54221,-79.86262],[43.52674,-79.9091],[43.5238,-79.9306],[43.51192,-79.95001],[43.4974,-79.96293],[43.49427,-79.98201],[43.48178,-80.00583],[43.47338,-80.03662],[43.47102,-80.06543],[43.4502,-80.13285],[43.44984,-80.16616],[43.44229,-80.20738],[43.43572,-80.24078],[43.41557,-80.30003],[43.41352,-80.35361],[43.40398,-80.37629],[43.43628,-80.45518],[43.47348,-80.47781],[43.47594,-80.494],[43.46732,-80.52513],[43.47374,-80.53168],[43.4688,-80.53914],[43.47269,-80.54432]],"routeId":"preset_waterloo_0","providerTag":"OSRM","trafficDelaySeconds":0},{"label":"Via Hwy 401 & Guelph Line","distanceMeters":123774,"durationSeconds":6864,"highwayFraction":0.738,"points":[[43.64563,-79.38074],[43.64318,-79.37793],[43.64008,-79.38519],[43.6326,-79.43079],[43.63854,-79.46073],[43.62751,-79.48226],[43.61467,-79.54831],[43.67051,-79.57457],[43.67127,-79.58612],[43.60438,-79.74998],[43.59798,-79.79828],[43.54221,-79.86262],[43.52674,-79.9091],[43.52323,-79.93195],[43.49678,-79.96429],[43.49427,-79.98201],[43.48124,-80.00763],[43.47315,-80.03794],[43.47102,-80.06543],[43.4498,-80.13526],[43.45069,-80.1774],[43.4716,-80.18715],[43.52788,-80.26114],[43.53824,-80.24581],[43.54545,-80.24273],[43.54476,-80.24816],[43.53326,-80.27438],[43.55009,-80.29806],[43.51494,-80.34634],[43.49195,-80.41144],[43.48263,-80.41822],[43.48984,-80.43192],[43.48211,-80.44555],[43.47699,-80.46832],[43.4894,-80.49391],[43.4688,-80.53914],[43.47269,-80.54432]],"routeId":"preset_waterloo_1","providerTag":"OSRM","trafficDelaySeconds":0}],"scarborough":[{"label":"Via Don Valley Pkwy & Hwy 401","distanceMeters":23695,"durationSeconds":1402,"highwayFraction":0.796,"points":[[43.64563,-79.38074],[43.64983,-79.3703],[43.65195,-79.3612],[43.65383,-79.35861],[43.65554,-79.35843],[43.65809,-79.35335],[43.66955,-79.35727],[43.67741,-79.36198],[43.68177,-79.36239],[43.68988,-79.3601],[43.69723,-79.35219],[43.69756,-79.34195],[43.70182,-79.33374],[43.70825,-79.33064],[43.71335,-79.32514],[43.7156,-79.32529],[43.72304,-79.33006],[43.76702,-79.33647],[43.7684,-79.31177],[43.77827,-79.26699],[43.77771,-79.2643],[43.77334,-79.26236],[43.77497,-79.25862]],"routeId":"preset_scarborough_0","providerTag":"OSRM","trafficDelaySeconds":0},{"label":"Via Eastern Ave & Warden Ave","distanceMeters":23376,"durationSeconds":2179,"highwayFraction":0.0,"points":[[43.64563,-79.38074],[43.64983,-79.3703],[43.65195,-79.3612],[43.65669,-79.35246],[43.65646,-79.34767],[43.6601,-79.33119],[43.66151,-79.32962],[43.66378,-79.3198],[43.66635,-79.31289],[43.67202,-79.31006],[43.67694,-79.3041],[43.68006,-79.29303],[43.68098,-79.28299],[43.68281,-79.27814],[43.68777,-79.27093],[43.71359,-79.28157],[43.71315,-79.27901],[43.714,-79.27917],[43.71315,-79.27901],[43.71356,-79.28171],[43.71198,-79.28107],[43.71682,-79.25988],[43.73514,-79.24739],[43.77334,-79.26236],[43.77497,-79.25862]],"routeId":"preset_scarborough_1","providerTag":"OSRM","trafficDelaySeconds":0}]};

function isNear(a, b) {
  return a && b && Math.abs(a.lat - b.lat) < 0.008 && Math.abs(a.lon - b.lon) < 0.008;
}

export function getPresetRoutesForPair(presetId, origin, destination) {
  if (presetId && PRESET_ROUTES_BY_ID[presetId] && isNear(origin, DEFAULT_ORIGIN)) {
    return PRESET_ROUTES_BY_ID[presetId];
  }
  if (isNear(origin, DEFAULT_ORIGIN)) {
    const matched = PRESET_DESTINATIONS.find((d) => isNear(d, destination));
    if (matched) return PRESET_ROUTES_BY_ID[matched.id];
  }
  return null;
}

// Ported from RegionalAndGoogleFuelPriceProvider.kt companion & buildRegionalReferenceQuotes
export function currencyScaleFactor(currencyCode) {
  if (currencyCode === 'JPY') return 60.0;
  if (currencyCode === 'MXN') return 12.0;
  if (currencyCode === 'USD') return 0.72;
  return 1.0;
}

export function basePricePerLitreFor(currencyCode, fuelGrade) {
  let gradeDelta = 0.0;
  if (fuelGrade === 'MID_GRADE') gradeDelta = 0.14;
  else if (fuelGrade === 'PREMIUM') gradeDelta = 0.28;
  else if (fuelGrade === 'DIESEL') gradeDelta = 0.12;

  switch (currencyCode) {
    case 'CAD':
      return 1.559 + gradeDelta;
    case 'USD':
      return 0.911 + gradeDelta * 0.72;
    case 'EUR':
      return 1.78 + gradeDelta;
    case 'GBP':
      return 1.42 + gradeDelta;
    case 'JPY':
      return 175.0 + gradeDelta * 60.0;
    default:
      return 1.55 + gradeDelta;
  }
}

export function buildRegionalReferenceQuotes({
  center,
  fuelGrade,
  currencyCode,
  pinnedBrands = [],
}) {
  const base = basePricePerLitreFor(currencyCode, fuelGrade);
  const scale = currencyScaleFactor(currencyCode);
  const gradeInfo = getFuelGradeInfo(fuelGrade);

  const stations = [
    ['Costco Gas', 'Costco', -0.09 * scale],
    ['Canadian Tire Gas+', 'Canadian Tire', -0.03 * scale],
    ['Pioneer Energy', 'Pioneer', -0.02 * scale],
    ['Petro-Canada', 'Petro-Canada', 0.0],
    ['Shell', 'Shell', 0.015 * scale],
    ['Esso', 'Esso', 0.02 * scale],
  ];

  const quotes = stations.map(([label, brand, offset], idx) => {
    const isPreferredBrand = pinnedBrands.some(
      (b) => b.toLowerCase() === brand.toLowerCase()
    );
    const point = {
      lat: center.lat + (idx - 2) * 0.0055,
      lon: center.lon + (idx - 2) * 0.007,
    };
    return {
      stationId: `ref_${currencyCode}_${fuelGrade}_${idx}`,
      stationName: `${label}`,
      normalizedBrand: brand,
      pricePerLitreLocal: Math.max(0.1, base + offset),
      currencyCode,
      point,
      updatedHint: `Regional benchmark · ${gradeInfo.shortLabel}`,
      isPreferredBrand,
      distanceFromSearchKm: haversineKm(center, point),
      addressSubtitle: 'Near selected area',
    };
  });

  return quotes.sort((a, b) => {
    if (a.isPreferredBrand !== b.isPreferredBrand) return a.isPreferredBrand ? -1 : 1;
    return a.pricePerLitreLocal - b.pricePerLitreLocal;
  });
}

export function createInitialDemoTrips() {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      id: 'seed_trip_1',
      tripNumber: 3,
      vehicleId: 'demo_civic_2023',
      vehicleLabel: '2023 Honda Civic',
      originLabel: 'Union Station',
      destinationLabel: 'Pearson Airport (YYZ)',
      distanceKm: 33.2,
      durationSeconds: 1920,
      idleSeconds: 310,
      fuelUsedLitres: 2.34,
      idleFuelLitres: 0.06,
      fuelPricePerLitreLocal: 1.559,
      currencyCode: 'CAD',
      totalCostLocal: 2.34 * 1.559,
      estimatedCostLocal: 2.28 * 1.559,
      plannedRouteLabel: 'Via Gardiner Expwy & Hwy 427',
      points: PRESET_ROUTES_BY_ID.pearson[0].points,
      createdAtEpochMs: now - 1 * day,
      failSafeNote: '',
      wasFailSafeAdjusted: false,
    },
    {
      id: 'seed_trip_2',
      tripNumber: 2,
      vehicleId: 'demo_civic_2023',
      vehicleLabel: '2023 Honda Civic',
      originLabel: 'Union Station',
      destinationLabel: 'Yorkdale Shopping Centre',
      distanceKm: 13.6,
      durationSeconds: 1500,
      idleSeconds: 420,
      fuelUsedLitres: 1.12,
      idleFuelLitres: 0.08,
      fuelPricePerLitreLocal: 1.559,
      currencyCode: 'CAD',
      totalCostLocal: 1.12 * 1.559,
      estimatedCostLocal: 1.15 * 1.559,
      plannedRouteLabel: 'Via University Ave & Avenue Rd',
      points: PRESET_ROUTES_BY_ID.yorkdale[0].points,
      createdAtEpochMs: now - 2 * day,
      failSafeNote: '',
      wasFailSafeAdjusted: false,
    },
    {
      id: 'seed_trip_3',
      tripNumber: 1,
      vehicleId: 'demo_civic_2023',
      vehicleLabel: '2023 Honda Civic',
      originLabel: 'Union Station',
      destinationLabel: 'University of Waterloo',
      distanceKm: 115.2,
      durationSeconds: 5520,
      idleSeconds: 480,
      fuelUsedLitres: 7.58,
      idleFuelLitres: 0.09,
      fuelPricePerLitreLocal: 1.559,
      currencyCode: 'CAD',
      totalCostLocal: 7.58 * 1.559,
      estimatedCostLocal: 7.45 * 1.559,
      plannedRouteLabel: 'Via Highway 401 W',
      points: PRESET_ROUTES_BY_ID.waterloo[0].points,
      createdAtEpochMs: now - 5 * day,
      failSafeNote: '',
      wasFailSafeAdjusted: false,
    },
  ];
}

export const SAMPLE_RECEIPTS = [
  {
    id: 'sample_costco',
    title: 'Costco Gas #538',
    location: 'Queensway · Etobicoke, ON',
    rawUnitPrice: '146.9',
    unitLabel: 'c/L (Regular 87)',
    litres: '38.4',
    odometerKm: '42315',
    totalPaid: '$56.41 CAD',
    daysSpan: 7,
    hint: '495 km since last odometer · 7.76 L/100km observed',
  },
  {
    id: 'sample_petro',
    title: 'Petro-Canada #204',
    location: 'Bloor St W · Toronto, ON',
    rawUnitPrice: '155.9',
    unitLabel: 'c/L (Regular 87)',
    litres: '31.2',
    odometerKm: '42280',
    totalPaid: '$48.64 CAD',
    daysSpan: 3,
    hint: '460 km since last odometer · 6.78 L/100km observed',
  },
];
