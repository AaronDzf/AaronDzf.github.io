import { clamp } from './burnRateModels';
import { displayUnitPriceToPerLitre, formatFuelUnitPrice } from './fuelCostEngine';

// --- EfficiencyCalibrator.kt ---
const MIN_CALIBRATION_DELTA_KM = 25.0;
const PRIOR_WEIGHT = 0.7;
const OBSERVED_WEIGHT = 0.3;

export function calibrateFromFillUp(vehicle, newOdometerKm, litresPumped) {
  const deltaKm = newOdometerKm - vehicle.lastOdometerKm;
  if (
    !Number.isFinite(newOdometerKm) ||
    !Number.isFinite(litresPumped) ||
    vehicle.lastOdometerKm <= 0 ||
    deltaKm < MIN_CALIBRATION_DELTA_KM ||
    litresPumped <= 0.5
  ) {
    return {
      observedLPer100Km: 0,
      updatedCalibratedLPer100Km: vehicle.calibratedLPer100Km,
      updatedOdometerKm: Math.max(vehicle.lastOdometerKm || 0, newOdometerKm || 0),
      deltaKm: Math.max(0, Number.isFinite(deltaKm) ? deltaKm : 0),
      didCalibrate: false,
    };
  }

  const observed = clamp((litresPumped / deltaKm) * 100.0, 2.0, 40.0);
  const blended = clamp(
    vehicle.calibratedLPer100Km * PRIOR_WEIGHT + observed * OBSERVED_WEIGHT,
    2.0,
    40.0
  );

  return {
    observedLPer100Km: observed,
    updatedCalibratedLPer100Km: blended,
    updatedOdometerKm: newOdometerKm,
    deltaKm,
    didCalibrate: true,
  };
}

// --- ReceiptRateEngine.kt ---
const DECIMAL_CENTS_CURRENCIES = new Set(['CAD', 'USD', 'EUR', 'GBP', 'AUD', 'NZD', 'CHF']);

export function normalizeOcrUnitPriceToPerLitre(rawPrice, volumeUnit, currencyCode) {
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
    return { pricePerLitre: 0, displayUnitPrice: 0, wasConvertedFromCents: false };
  }
  const upper = String(currencyCode || 'CAD').toUpperCase();
  let normalizedDisplay = rawPrice;
  let wasConvertedFromCents = false;

  if (volumeUnit === 'LITRE' && DECIMAL_CENTS_CURRENCIES.has(upper) && rawPrice >= 50 && rawPrice <= 499.9) {
    normalizedDisplay = rawPrice / 100.0;
    wasConvertedFromCents = true;
  } else if (
    volumeUnit === 'US_GALLON' &&
    DECIMAL_CENTS_CURRENCIES.has(upper) &&
    rawPrice >= 150 &&
    rawPrice <= 999.9
  ) {
    normalizedDisplay = rawPrice / 100.0;
    wasConvertedFromCents = true;
  }

  const pricePerLitre = displayUnitPriceToPerLitre(normalizedDisplay, volumeUnit);
  return { pricePerLitre, displayUnitPrice: normalizedDisplay, wasConvertedFromCents };
}

export function localDayBounds(localEpochMs) {
  const start = new Date(localEpochMs);
  start.setHours(0, 0, 0, 0);
  const end = new Date(localEpochMs);
  end.setHours(23, 59, 59, 999);
  return { startMs: start.getTime(), endMs: end.getTime() };
}

export function rollingLocalBounds(anchorLocalMs, daysSpan) {
  const span = Math.max(1, daysSpan);
  const { endMs } = localDayBounds(anchorLocalMs);
  const start = new Date(anchorLocalMs);
  start.setDate(start.getDate() - (span - 1));
  start.setHours(0, 0, 0, 0);
  return { startMs: start.getTime(), endMs };
}

export function parseReceiptDateIsoToEpochMs(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return new Date(year, month - 1, day, 12, 0, 0, 0).getTime();
}

export function recalculateTripWithReceipt(trip, receipt, unitConfig) {
  const newRatePerLitre = clamp(receipt.pricePerLitreLocal, 0.01, 1000.0);
  const newTotalCost = clamp(trip.fuelUsedLitres * newRatePerLitre, 0.0, 1000000.0);
  const rateDisplay = formatFuelUnitPrice(newRatePerLitre, unitConfig);
  const stationTag =
    (receipt.stationName || '').trim() ||
    (receipt.normalizedStationBrand || '').trim() ||
    'Saved receipt';
  const receiptNote = `Receipt rate applied (${stationTag} @ ${rateDisplay})`;
  const mergedNote =
    !trip.failSafeNote || trip.failSafeNote.startsWith('Receipt rate applied')
      ? receiptNote
      : `${trip.failSafeNote.slice(0, 180)} · ${receiptNote}`.slice(0, 300);

  return {
    ...trip,
    fuelPricePerLitreLocal: newRatePerLitre,
    totalCostLocal: newTotalCost,
    currencyCode: receipt.currencyCode || trip.currencyCode,
    wasFailSafeAdjusted: true,
    failSafeNote: mergedNote,
  };
}

export function previewReceiptApplication(trips, receipt, startLocalMs, endLocalMs, unitConfig) {
  const low = Math.min(startLocalMs, endLocalMs);
  const high = Math.max(startLocalMs, endLocalMs);
  const matchingTrips = trips.filter((t) => {
    const ts = t.createdAtEpochMs || t.endedAtEpochMs || 0;
    return ts >= low && ts <= high;
  });
  const updatedTrips = matchingTrips.map((t) => recalculateTripWithReceipt(t, receipt, unitConfig));
  const previousTotalCost = matchingTrips.reduce((sum, t) => sum + t.totalCostLocal, 0);
  const updatedTotalCost = updatedTrips.reduce((sum, t) => sum + t.totalCostLocal, 0);
  return {
    matchingTrips,
    updatedTrips,
    previousTotalCost,
    updatedTotalCost,
    costDelta: updatedTotalCost - previousTotalCost,
  };
}

export function formatShortDate(epochMs) {
  return new Date(epochMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// --- PreferenceLearningEngine.kt ---
const KNOWN_CHAINS = [
  ['Costco', ['costco']],
  ['Shell', ['shell']],
  ['Petro-Canada', ['petro-canada', 'petro canada', 'petrocanada']],
  ['Esso', ['esso', 'circle k esso']],
  ['Mobil', ['mobil']],
  ['Canadian Tire', ['canadian tire', 'gas+']],
  ['Pioneer', ['pioneer']],
  ['Ultramar', ['ultramar']],
  ['Chevron', ['chevron']],
  ['BP', ['bp ', 'bp gas']],
  ['Exxon', ['exxon']],
  ['Sunoco', ['sunoco']],
  ['7-Eleven', ['7-eleven', '7 eleven', '7eleven']],
  ['Pemex', ['pemex']],
  ['TotalEnergies', ['totalenergies', 'total energies']],
];

export function normalizeStationBrand(rawStationName) {
  const cleaned = String(rawStationName || '').trim();
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  const matched = KNOWN_CHAINS.find(([, tokens]) => tokens.some((token) => lower.includes(token)));
  if (matched) return matched[0];
  return cleaned
    .replace(/#\d+/g, '')
    .replace(/\d+/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .join(' ')
    .slice(0, 40);
}

export function recordStationInteraction(prefs, rawStationName) {
  const brand = normalizeStationBrand(rawStationName);
  if (!brand) return { updatedPrefs: prefs, suggestion: null };

  const counts = { ...(prefs.brandFillCounts || {}) };
  const newCount = (counts[brand] || 0) + 1;
  counts[brand] = newCount;

  let bounded = counts;
  const entries = Object.entries(counts);
  if (entries.length > 25) {
    bounded = Object.fromEntries(entries.sort((a, b) => b[1] - a[1]).slice(0, 25));
  }

  const totalFills = Math.max(
    1,
    Object.values(bounded).reduce((sum, n) => sum + n, 0)
  );
  const share = newCount / totalFills;
  const pinned = prefs.pinnedStationBrands || [];
  const shouldSuggest = newCount >= 2 && share >= 0.55 && !pinned.includes(brand);

  return {
    updatedPrefs: { ...prefs, brandFillCounts: bounded },
    suggestion: shouldSuggest ? { brand, fillCount: newCount, share } : null,
  };
}
