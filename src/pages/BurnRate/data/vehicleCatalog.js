// Curated vehicle specs ported directly from FuelEconomyCatalogProvider.kt
export const CURATED_VEHICLE_CATALOG = [
  { id: 'honda_civic_20', make: 'Honda', model: 'Civic', trim: '2.0L CVT', fuelType: 'REGULAR', city: 7.7, hwy: 6.0, comb: 6.9, idle: 0.7 },
  { id: 'honda_civic_15t', make: 'Honda', model: 'Civic', trim: '1.5L Turbo CVT', fuelType: 'REGULAR', city: 7.1, hwy: 5.6, comb: 6.5, idle: 0.65 },
  { id: 'honda_accord_hyb', make: 'Honda', model: 'Accord Hybrid', trim: '2.0L eCVT', fuelType: 'HYBRID', city: 5.0, hwy: 5.3, comb: 5.1, idle: 0.15 },
  { id: 'honda_crv_15t', make: 'Honda', model: 'CR-V', trim: '1.5L Turbo AWD', fuelType: 'REGULAR', city: 8.7, hwy: 7.3, comb: 8.1, idle: 0.75 },
  { id: 'honda_crv_hyb', make: 'Honda', model: 'CR-V Hybrid', trim: '2.0L eCVT AWD', fuelType: 'HYBRID', city: 5.9, hwy: 6.9, comb: 6.4, idle: 0.15 },
  { id: 'toyota_corolla', make: 'Toyota', model: 'Corolla', trim: '2.0L CVT', fuelType: 'REGULAR', city: 7.4, hwy: 5.7, comb: 6.7, idle: 0.68 },
  { id: 'toyota_corolla_hyb', make: 'Toyota', model: 'Corolla Hybrid', trim: '1.8L eCVT', fuelType: 'HYBRID', city: 4.4, hwy: 5.1, comb: 4.7, idle: 0.14 },
  { id: 'toyota_prius', make: 'Toyota', model: 'Prius', trim: '2.0L Hybrid eCVT', fuelType: 'HYBRID', city: 4.1, hwy: 4.2, comb: 4.1, idle: 0.12 },
  { id: 'toyota_camry_hyb', make: 'Toyota', model: 'Camry Hybrid', trim: '2.5L eCVT', fuelType: 'HYBRID', city: 4.9, hwy: 5.0, comb: 4.9, idle: 0.15 },
  { id: 'toyota_rav4', make: 'Toyota', model: 'RAV4', trim: '2.5L Auto AWD', fuelType: 'REGULAR', city: 8.8, hwy: 7.1, comb: 8.0, idle: 0.8 },
  { id: 'toyota_rav4_hyb', make: 'Toyota', model: 'RAV4 Hybrid', trim: '2.5L AWD eCVT', fuelType: 'HYBRID', city: 5.8, hwy: 6.3, comb: 6.0, idle: 0.15 },
  { id: 'toyota_tacoma', make: 'Toyota', model: 'Tacoma', trim: '3.5L V6 4WD', fuelType: 'REGULAR', city: 13.0, hwy: 10.5, comb: 11.9, idle: 1.02 },
  { id: 'subaru_outback_25', make: 'Subaru', model: 'Outback', trim: '2.5i Boxer AWD CVT', fuelType: 'REGULAR', city: 9.2, hwy: 7.3, comb: 8.3, idle: 0.8 },
  { id: 'subaru_crosstrek_25', make: 'Subaru', model: 'Crosstrek', trim: '2.5L AWD', fuelType: 'REGULAR', city: 8.9, hwy: 7.2, comb: 8.1, idle: 0.78 },
  { id: 'subaru_wrx', make: 'Subaru', model: 'WRX', trim: '2.4L Turbo AWD 6MT', fuelType: 'PREMIUM', city: 12.3, hwy: 9.0, comb: 10.8, idle: 0.88 },
  { id: 'mazda3_25', make: 'Mazda', model: 'Mazda3', trim: '2.5L Auto', fuelType: 'REGULAR', city: 8.9, hwy: 6.6, comb: 7.8, idle: 0.78 },
  { id: 'mazda_cx5', make: 'Mazda', model: 'CX-5', trim: '2.5L AWD Auto', fuelType: 'REGULAR', city: 9.8, hwy: 7.9, comb: 9.0, idle: 0.82 },
  { id: 'hyundai_elantra', make: 'Hyundai', model: 'Elantra', trim: '2.0L IVT', fuelType: 'REGULAR', city: 7.3, hwy: 5.6, comb: 6.5, idle: 0.68 },
  { id: 'hyundai_elantra_hyb', make: 'Hyundai', model: 'Elantra Hybrid', trim: '1.6L DCT', fuelType: 'HYBRID', city: 4.4, hwy: 4.1, comb: 4.3, idle: 0.14 },
  { id: 'kia_sportage_hyb', make: 'Kia', model: 'Sportage Hybrid', trim: '1.6L Turbo AWD', fuelType: 'HYBRID', city: 6.1, hwy: 6.2, comb: 6.2, idle: 0.15 },
  { id: 'ford_maverick_hyb', make: 'Ford', model: 'Maverick', trim: '2.5L Hybrid FWD', fuelType: 'HYBRID', city: 5.6, hwy: 7.1, comb: 6.3, idle: 0.15 },
  { id: 'ford_f150_27', make: 'Ford', model: 'F-150', trim: '2.7L EcoBoost 4x4', fuelType: 'REGULAR', city: 12.6, hwy: 9.8, comb: 11.4, idle: 1.05 },
  { id: 'chevy_silverado', make: 'Chevrolet', model: 'Silverado 1500', trim: '5.3L V8 4WD', fuelType: 'REGULAR', city: 14.9, hwy: 11.8, comb: 13.5, idle: 1.25 },
  { id: 'bmw_330i', make: 'BMW', model: '330i', trim: '2.0L TwinPower xDrive', fuelType: 'PREMIUM', city: 9.4, hwy: 6.9, comb: 8.3, idle: 0.82 },
  { id: 'lexus_nx350h', make: 'Lexus', model: 'NX 350h', trim: '2.5L Hybrid AWD', fuelType: 'PREMIUM', city: 5.7, hwy: 6.4, comb: 6.0, idle: 0.15 },
  { id: 'vw_golf_gti', make: 'Volkswagen', model: 'Golf GTI', trim: '2.0L Turbo DSG', fuelType: 'PREMIUM', city: 9.8, hwy: 7.0, comb: 8.5, idle: 0.78 },
  { id: 'taxi_std', make: 'Taxi / Rideshare', model: 'Standard Sedan', trim: 'Traveler Estimator', fuelType: 'REGULAR', city: 10.2, hwy: 7.4, comb: 9.2, idle: 0.85 },
];

export function createVehicleFromCatalog(entry, year = 2023, overrides = {}) {
  return {
    id: overrides.id || `veh_${entry.id}_${year}_${Math.random().toString(36).slice(2, 6)}`,
    year,
    make: entry.make,
    model: entry.model,
    trim: entry.trim,
    nickname: overrides.nickname || '',
    fuelType: entry.fuelType,
    factoryCityLPer100Km: entry.city,
    factoryHwyLPer100Km: entry.hwy,
    factoryCombinedLPer100Km: entry.comb,
    calibratedLPer100Km: overrides.calibratedLPer100Km ?? entry.comb,
    idleBurnLPerHour: entry.idle,
    lastOdometerKm: overrides.lastOdometerKm ?? 42000,
    calibrationCount: overrides.calibrationCount ?? 0,
  };
}

export function createInitialDemoVehicles() {
  const civic = CURATED_VEHICLE_CATALOG.find((v) => v.id === 'honda_civic_20');
  const rav4Hyb = CURATED_VEHICLE_CATALOG.find((v) => v.id === 'toyota_rav4_hyb');
  const f150 = CURATED_VEHICLE_CATALOG.find((v) => v.id === 'ford_f150_27');

  return [
    createVehicleFromCatalog(civic, 2023, {
      id: 'demo_civic_2023',
      calibratedLPer100Km: 7.3,
      lastOdometerKm: 41820,
      calibrationCount: 2,
    }),
    createVehicleFromCatalog(rav4Hyb, 2024, {
      id: 'demo_rav4_hyb_2024',
      calibratedLPer100Km: 6.0,
      lastOdometerKm: 18450,
      calibrationCount: 1,
    }),
    createVehicleFromCatalog(f150, 2022, {
      id: 'demo_f150_2022',
      calibratedLPer100Km: 11.4,
      lastOdometerKm: 63200,
      calibrationCount: 0,
    }),
  ];
}
