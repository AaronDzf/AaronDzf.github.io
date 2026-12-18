import { DEFAULT_UNIT_CONFIG, REGION_PRESETS } from './engine/burnRateModels';
import {
  calculateIncrementalFuelBurnLitres,
  evaluateRoutes,
  formatFuelUnitPrice,
} from './engine/fuelCostEngine';
import {
  calibrateFromFillUp,
  normalizeOcrUnitPriceToPerLitre,
  normalizeStationBrand,
  previewReceiptApplication,
  recordStationInteraction,
} from './engine/calibrationAndReceipts';

const CIVIC = {
  id: 'civic',
  factoryCityLPer100Km: 7.7,
  factoryHwyLPer100Km: 6.0,
  factoryCombinedLPer100Km: 6.9,
  calibratedLPer100Km: 6.9,
  idleBurnLPerHour: 0.7,
  lastOdometerKm: 40000,
};

test('evaluateRoutes flags cheapest and fastest routes and penalizes city idle', () => {
  const routes = evaluateRoutes({
    rawRoutes: [
      {
        routeId: 'hwy',
        label: 'Highway',
        distanceMeters: 20000,
        durationSeconds: 1000,
        highwayFraction: 0.9,
        trafficDelaySeconds: 0,
        points: [],
      },
      {
        routeId: 'city',
        label: 'City',
        distanceMeters: 20000,
        durationSeconds: 2600,
        highwayFraction: 0.0,
        trafficDelaySeconds: 0,
        points: [],
      },
    ],
    vehicle: CIVIC,
    fuelPricePerLitreLocal: 1.559,
    config: DEFAULT_UNIT_CONFIG,
  });

  const hwy = routes.find((r) => r.routeId === 'hwy');
  const city = routes.find((r) => r.routeId === 'city');

  expect(hwy.isFastest).toBe(true);
  expect(hwy.isCheapest).toBe(true);
  expect(city.estimatedIdleLitres).toBeGreaterThan(hwy.estimatedIdleLitres);
  expect(city.estimatedCostLocal).toBeGreaterThan(hwy.estimatedCostLocal);
});

test('calculateIncrementalFuelBurnLitres switches to idle burn at or below 5 km/h', () => {
  const idle = calculateIncrementalFuelBurnLitres({
    deltaKm: 0,
    deltaSeconds: 3600,
    speedKmh: 0,
    vehicle: CIVIC,
  });
  expect(idle.totalLitres).toBeCloseTo(0.7, 5);
  expect(idle.idleLitres).toBeCloseTo(0.7, 5);

  const cruise = calculateIncrementalFuelBurnLitres({
    deltaKm: 10,
    deltaSeconds: 360,
    speedKmh: 100,
    vehicle: CIVIC,
  });
  expect(cruise.totalLitres).toBeCloseTo(0.6, 5);
  expect(cruise.idleLitres).toBe(0);
});

test('calibrateFromFillUp applies 70/30 EMA and ignores deltas under 25 km', () => {
  const skipped = calibrateFromFillUp(CIVIC, 40010, 5);
  expect(skipped.didCalibrate).toBe(false);
  expect(skipped.updatedCalibratedLPer100Km).toBe(6.9);

  // 40 L over 500 km = 8.0 L/100km -> 0.7 * 6.9 + 0.3 * 8.0 = 7.23
  const updated = calibrateFromFillUp(CIVIC, 40500, 40);
  expect(updated.didCalibrate).toBe(true);
  expect(updated.observedLPer100Km).toBeCloseTo(8.0, 5);
  expect(updated.updatedCalibratedLPer100Km).toBeCloseTo(7.23, 5);
});

test('normalizeOcrUnitPriceToPerLitre converts cents-per-litre and previews trip delta', () => {
  const cad = normalizeOcrUnitPriceToPerLitre(155.9, 'LITRE', 'CAD');
  expect(cad.wasConvertedFromCents).toBe(true);
  expect(cad.pricePerLitre).toBeCloseTo(1.559, 4);
  expect(formatFuelUnitPrice(cad.pricePerLitre, DEFAULT_UNIT_CONFIG)).toBe('$1.559/L CAD');

  const usd = REGION_PRESETS.find((r) => r.id === 'US_IMPERIAL');
  const gal = normalizeOcrUnitPriceToPerLitre(345.9, 'US_GALLON', 'USD');
  expect(gal.wasConvertedFromCents).toBe(true);
  expect(formatFuelUnitPrice(gal.pricePerLitre, usd)).toBe('$3.46/gal USD');

  const now = Date.now();
  const preview = previewReceiptApplication(
    [
      {
        id: 't1',
        fuelUsedLitres: 10,
        totalCostLocal: 16.0,
        currencyCode: 'CAD',
        createdAtEpochMs: now,
        failSafeNote: '',
      },
    ],
    { stationName: 'Costco Gas', normalizedStationBrand: 'Costco', pricePerLitreLocal: 1.469, currencyCode: 'CAD' },
    now - 1000,
    now + 1000,
    DEFAULT_UNIT_CONFIG
  );
  expect(preview.matchingTrips).toHaveLength(1);
  expect(preview.updatedTotalCost).toBeCloseTo(14.69, 2);
  expect(preview.costDelta).toBeCloseTo(-1.31, 2);
});

test('PreferenceLearningEngine normalizes brands and suggests pinning at >= 2 fills & >= 55% share', () => {
  expect(normalizeStationBrand('Circle K Esso #412')).toBe('Esso');
  expect(normalizeStationBrand('Canadian Tire Gas+ #88')).toBe('Canadian Tire');

  const first = recordStationInteraction({ pinnedStationBrands: [], brandFillCounts: {} }, 'Costco #538');
  expect(first.suggestion).toBeNull();

  const second = recordStationInteraction(first.updatedPrefs, 'Costco Gas Etobicoke');
  expect(second.suggestion).not.toBeNull();
  expect(second.suggestion.brand).toBe('Costco');
  expect(second.suggestion.fillCount).toBe(2);
});
