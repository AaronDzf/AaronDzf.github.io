export const BURNRATE_REPO_URL = 'https://github.com/AaronDzf/BurnRate';

export const BURNRATE_STATS = [
  {
    value: '4',
    label: 'Domain engines',
    detail: 'Cost, calibration, receipts, and brand learning',
  },
  {
    value: '0',
    label: 'Required API keys',
    detail: 'Falls back to OSM, OSRM, Photon, and Overpass',
  },
  {
    value: '70 / 30',
    label: 'EMA calibration blend',
    detail: 'Prior efficiency vs. observed fill-up economy',
  },
  {
    value: 'Guest',
    label: 'Local demo mode',
    detail: 'Runs in browser storage with no sign-in',
  },
];

export const DEMO_SCENARIOS = [
  {
    id: 'compare-airport',
    label: 'Compare highway vs. city',
    hint: 'Union Station to Pearson Airport',
  },
  {
    id: 'switch-hybrid',
    label: 'Switch to a hybrid',
    hint: 'See idle burn drop on the same route',
  },
  {
    id: 'simulate-drive',
    label: 'Run a simulated drive',
    hint: 'Watch fuel and red-light idle tick up',
  },
  {
    id: 'reconcile-receipt',
    label: 'Reconcile a gas receipt',
    hint: 'Normalize 146.9 c/L and update trips',
  },
];

export const ENGINE_CARDS = [
  {
    index: '01',
    title: 'Dynamic Fuel and Idle Cost',
    file: 'FuelCostEngine',
    summary:
      'Navigation apps rank routes by minutes rather than dollars. BurnRate scales factory city and highway ratings by each vehicle’s learned calibration multiplier (0.65× to 1.50×), then adds explicit idle burn so stop-and-go routes are penalized accurately.',
    formula: 'Fuel = (Hwy km × Hwy rate) + (City km × City rate) + (Idle hrs × Idle burn)',
    notes: [
      'Estimates 0.45 min/km of signal wait on city segments, plus inferred crawl when average speed drops below 32 km/h without a traffic feed.',
      'During active trips, switches to the vehicle’s hourly idle burn whenever speed falls to 5 km/h or below.',
    ],
  },
  {
    index: '02',
    title: 'Fill-Up Efficiency Calibration',
    file: 'EfficiencyCalibrator',
    summary:
      'Factory fuel economy drifts with winter tires, driving habits, and engine age. Logging a full tank computes observed L/100km from odometer delta and litres pumped, then updates the vehicle gradually instead of whiplash-overwriting it.',
    formula: 'New rate = (0.70 × prior) + (0.30 × observed), clamped to 2–40 L/100km',
    notes: [
      'Ignores odometer deltas under 25 km or fills at or below 0.5 L so tiny top-ups cannot corrupt the baseline.',
      'Feeds directly into future route estimates across every currency and unit profile.',
    ],
  },
  {
    index: '03',
    title: 'Receipt Rate Reconciliation',
    file: 'ReceiptRateEngine',
    summary:
      'Pre-trip quotes use regional benchmarks when live station feeds aren’t available. Once you log or scan a fill-up receipt, the engine previews the exact cost delta and retroactively recalculates matching trips covered by that tank.',
    formula: '155.9 c/L → $1.559/L CAD  ·  345.9 c/gal → $3.459/gal USD',
    notes: [
      'Automatically normalizes cents-per-litre and cents-per-gallon inputs across decimal currencies.',
      'Maps receipt dates to local noon and inclusive day boundaries so UTC offsets never shift a fill-up by a day.',
    ],
  },
  {
    index: '04',
    title: 'Brand Preference Learning',
    file: 'PreferenceLearningEngine',
    summary:
      'Station feeds and receipts include noisy store numbers and branch text. The engine canonicalizes names across 15+ chains and quietly learns where you actually fill up without forcing manual setup.',
    formula: 'Suggest pin when fills ≥ 2 and brand share ≥ 55%',
    notes: [
      'Maps variants like “Circle K Esso #412” to “Esso” and “Gas+” to “Canadian Tire”.',
      'Keeps stored brand-count maps bounded to the top 25 entries to fit strict database schema rules.',
    ],
  },
];

export const ARCHITECTURE_ROWS = [
  {
    layer: 'Map Tiles',
    android: 'osmdroid (OpenStreetMap)',
    keyless: 'OpenStreetMap raster tiles',
    webDemo: 'Leaflet + Carto dark OSM tiles',
  },
  {
    layer: 'Routing',
    android: 'Google Routes API',
    keyless: 'Public OSRM (retries without exclude on 400)',
    webDemo: 'Live OSRM + cached GTA presets',
  },
  {
    layer: 'Place Search',
    android: 'Google Places Autocomplete',
    keyless: 'Photon (OpenStreetMap)',
    webDemo: 'Live Photon + quick preset picks',
  },
  {
    layer: 'Fuel Prices',
    android: 'Google Places FuelOptions',
    keyless: 'Overpass stations + regional benchmarks',
    webDemo: 'Exact regional benchmark & brand offsets',
  },
  {
    layer: 'Vehicle Specs',
    android: 'FuelEconomy.gov REST API',
    keyless: 'Built-in curated vehicle catalog',
    webDemo: 'Curated catalog + custom vehicle form',
  },
  {
    layer: 'Live Tracking',
    android: 'FusedLocationProvider GPS',
    keyless: 'On-device GPS (no network needed)',
    webDemo: 'Simulated GPS drive + red-light idle toggle',
  },
  {
    layer: 'Receipt OCR',
    android: 'Firebase AI + App Check',
    keyless: 'Manual entry when unconfigured',
    webDemo: 'Guided sample receipts + manual entry',
  },
  {
    layer: 'Storage & Auth',
    android: 'Room DB + Firestore / Google Sign-In',
    keyless: 'Demo build skips sign-in (guest only)',
    webDemo: 'Guest-only local browser storage',
  },
];
