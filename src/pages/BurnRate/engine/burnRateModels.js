export const TORONTO_BASELINE = { lat: 43.6453, lon: -79.3806 };

export const FUEL_GRADES = [
  { id: 'REGULAR', displayName: 'Regular 87', shortLabel: '87 Reg', isPumpGrade: true },
  { id: 'MID_GRADE', displayName: 'Mid-Grade 89', shortLabel: '89 Mid', isPumpGrade: true },
  { id: 'PREMIUM', displayName: 'Premium 91+', shortLabel: '91+ Prem', isPumpGrade: true },
  { id: 'DIESEL', displayName: 'Diesel', shortLabel: 'Diesel', isPumpGrade: true },
  { id: 'HYBRID', displayName: 'Hybrid / Regular', shortLabel: '87 Reg', isPumpGrade: false },
];

export const PUMP_FUEL_GRADES = FUEL_GRADES.filter((g) => g.isPumpGrade);

export function getFuelGradeInfo(gradeId) {
  return FUEL_GRADES.find((g) => g.id === gradeId) || FUEL_GRADES[0];
}

export const REGION_PRESETS = [
  {
    id: 'CA_METRIC',
    label: 'Toronto / Canada (CAD)',
    shortLabel: 'Canada · CAD',
    distanceUnit: 'KM',
    distanceShort: 'km',
    efficiencyUnit: 'L_PER_100KM',
    fuelVolumeUnit: 'LITRE',
    volumeShort: 'L',
    currencyCode: 'CAD',
    currencySymbol: '$',
    defaultFuelPricePerLitreLocal: 1.559,
  },
  {
    id: 'US_IMPERIAL',
    label: 'United States (USD)',
    shortLabel: 'USA · USD',
    distanceUnit: 'MILES',
    distanceShort: 'mi',
    efficiencyUnit: 'MPG_US',
    fuelVolumeUnit: 'US_GALLON',
    volumeShort: 'gal',
    currencyCode: 'USD',
    currencySymbol: '$',
    defaultFuelPricePerLitreLocal: 0.911,
  },
  {
    id: 'EUR_METRIC',
    label: 'Eurozone (EUR)',
    shortLabel: 'Europe · EUR',
    distanceUnit: 'KM',
    distanceShort: 'km',
    efficiencyUnit: 'L_PER_100KM',
    fuelVolumeUnit: 'LITRE',
    volumeShort: 'L',
    currencyCode: 'EUR',
    currencySymbol: '€',
    defaultFuelPricePerLitreLocal: 1.78,
  },
  {
    id: 'GBP_UK',
    label: 'United Kingdom (GBP)',
    shortLabel: 'UK · GBP',
    distanceUnit: 'MILES',
    distanceShort: 'mi',
    efficiencyUnit: 'L_PER_100KM',
    fuelVolumeUnit: 'LITRE',
    volumeShort: 'L',
    currencyCode: 'GBP',
    currencySymbol: '£',
    defaultFuelPricePerLitreLocal: 1.42,
  },
  {
    id: 'JPY_JP',
    label: 'Japan (JPY)',
    shortLabel: 'Japan · JPY',
    distanceUnit: 'KM',
    distanceShort: 'km',
    efficiencyUnit: 'KM_PER_L',
    fuelVolumeUnit: 'LITRE',
    volumeShort: 'L',
    currencyCode: 'JPY',
    currencySymbol: '¥',
    defaultFuelPricePerLitreLocal: 175.0,
  },
];

export const DEFAULT_UNIT_CONFIG = REGION_PRESETS[0];

export const DEFAULT_ROAD_PREFERENCES = {
  avoidTolls: false,
  avoidHighways: false,
  avoidFerries: false,
};

export function getRoadPreferencesSummary(prefs) {
  const labels = [];
  if (prefs?.avoidTolls) labels.push('No Tolls');
  if (prefs?.avoidHighways) labels.push('No Highways');
  if (prefs?.avoidFerries) labels.push('No Ferries');
  return labels.join(' · ');
}

export function getVehicleDisplayTitle(vehicle) {
  if (!vehicle) return 'Standard Car';
  if (vehicle.nickname && vehicle.nickname.trim()) return vehicle.nickname.trim();
  return `${vehicle.year} ${vehicle.make} ${vehicle.model}`.trim();
}

export function getVehicleShortLabel(vehicle) {
  if (!vehicle) return 'Car';
  if (vehicle.nickname && vehicle.nickname.trim()) return vehicle.nickname.trim();
  const shortYear = String(vehicle.year || '').slice(-2);
  const name = vehicle.model || vehicle.make || 'Car';
  return shortYear ? `'${shortYear} ${name}` : name;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

const CURRENCY_SYMBOLS = {
  CAD: '$',
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
};

export function getCurrencySymbol(currencyCode) {
  return CURRENCY_SYMBOLS[String(currencyCode || 'CAD').toUpperCase()] || '$';
}

export function formatRecordCurrency(amount, currencyCode) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const code = String(currencyCode || 'CAD').toUpperCase();
  const sym = getCurrencySymbol(code);
  const decimals = code === 'JPY' ? 0 : 2;
  return `${sym}${safe.toFixed(decimals)}`;
}
