import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MapIcon from '@mui/icons-material/Map';
import HistoryIcon from '@mui/icons-material/History';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import {
  DEFAULT_ROAD_PREFERENCES,
  DEFAULT_UNIT_CONFIG,
  REGION_PRESETS,
  getVehicleDisplayTitle,
} from '../engine/burnRateModels';
import {
  calculateIncrementalFuelBurnLitres,
  evaluateRoutes,
  formatCurrency,
  formatSignedCurrency,
  interpolateAlongPolyline,
} from '../engine/fuelCostEngine';
import {
  calibrateFromFillUp,
  normalizeStationBrand,
  previewReceiptApplication,
  recordStationInteraction,
} from '../engine/calibrationAndReceipts';
import { createInitialDemoVehicles } from '../data/vehicleCatalog';
import {
  DEFAULT_ORIGIN,
  PRESET_DESTINATIONS,
  PRESET_ROUTES_BY_ID,
  buildRegionalReferenceQuotes,
  createInitialDemoTrips,
} from '../data/presetRoutes';
import { fetchKeylessRoutes } from '../services/keylessRouting';
import AuthWelcomeView from './AuthWelcomeView';
import CockpitTab from './CockpitTab';
import TripsTab from './TripsTab';
import ReceiptsTab from './ReceiptsTab';
import GarageTab from './GarageTab';
import StationPickerSheet from './StationPickerSheet';

const STORAGE_KEY = 'burnrate_demo_state_v1';

const INITIAL_DRIVE_STATE = {
  isActive: false,
  isPaused: false,
  isIdling: false,
  simSpeed: 15,
  progress: 0,
  distanceKm: 0,
  elapsedSeconds: 0,
  idleSeconds: 0,
  fuelUsedLitres: 0,
  idleFuelLitres: 0,
  currentSpeedKmh: 0,
  position: null,
  routeSnapshot: null,
};

function createInitialReceipts() {
  const tenDaysAgo = Date.now() - 10 * 24 * 60 * 60 * 1000;
  return [
    {
      id: 'seed_receipt_1',
      stationName: 'Costco Gas #538',
      normalizedStationBrand: 'Costco',
      pricePerLitreLocal: 1.489,
      currencyCode: 'CAD',
      litres: 36.2,
      totalPaidLocal: 36.2 * 1.489,
      odometerKm: 41820,
      observedLPer100Km: 7.3,
      tripsUpdatedCount: 0,
      source: 'MANUAL',
      createdAtEpochMs: tenDaysAgo,
    },
  ];
}

function createFreshPersistedState() {
  return {
    vehicles: createInitialDemoVehicles(),
    activeVehicleId: 'demo_civic_2023',
    trips: createInitialDemoTrips(),
    receipts: createInitialReceipts(),
    unitConfigId: DEFAULT_UNIT_CONFIG.id,
    roadPreferences: { ...DEFAULT_ROAD_PREFERENCES },
    brandPrefs: {
      pinnedStationBrands: [],
      brandFillCounts: { Costco: 1 },
    },
    fuelGrade: 'REGULAR',
  };
}

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshPersistedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.vehicles) || parsed.vehicles.length === 0) {
      return createFreshPersistedState();
    }
    return {
      ...createFreshPersistedState(),
      ...parsed,
    };
  } catch {
    return createFreshPersistedState();
  }
}

const NAV_TABS = [
  { id: 'cockpit', label: 'Cockpit', Icon: MapIcon },
  { id: 'trips', label: 'Trips', Icon: HistoryIcon },
  { id: 'receipts', label: 'Receipts', Icon: ReceiptLongIcon },
  { id: 'garage', label: 'Garage', Icon: DirectionsCarIcon },
];

function BurnRateDemoApp({ scenarioCommand, resetSignal }) {
  const [persisted, setPersisted] = useState(loadPersistedState);
  const [showWelcome, setShowWelcome] = useState(false);
  const [activeTab, setActiveTab] = useState('cockpit');

  const [origin] = useState(DEFAULT_ORIGIN);
  const [destination, setDestination] = useState(PRESET_DESTINATIONS[0]);
  const [presetId, setPresetId] = useState(PRESET_DESTINATIONS[0].id);
  const [rawRoutes, setRawRoutes] = useState(PRESET_ROUTES_BY_ID.pearson);
  const [routeSourceNote, setRouteSourceNote] = useState('Captured from OSRM · Keyless OSM');
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState(PRESET_ROUTES_BY_ID.pearson[0].routeId);

  const [selectedStationId, setSelectedStationId] = useState(null);
  const [showStationSheet, setShowStationSheet] = useState(false);
  const [brandSuggestion, setBrandSuggestion] = useState(null);

  const [driveState, setDriveState] = useState(INITIAL_DRIVE_STATE);
  const [replayTrip, setReplayTrip] = useState(null);

  const [receiptComposerSignal, setReceiptComposerSignal] = useState(0);
  const [prefillSampleId, setPrefillSampleId] = useState('sample_costco');

  const lastResetRef = useRef(resetSignal);
  const lastScenarioSeqRef = useRef(scenarioCommand?.seq || 0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [persisted]);

  const unitConfig = useMemo(
    () => REGION_PRESETS.find((r) => r.id === persisted.unitConfigId) || DEFAULT_UNIT_CONFIG,
    [persisted.unitConfigId]
  );

  const activeVehicle = useMemo(
    () =>
      persisted.vehicles.find((v) => v.id === persisted.activeVehicleId) || persisted.vehicles[0],
    [persisted.vehicles, persisted.activeVehicleId]
  );

  const stations = useMemo(
    () =>
      buildRegionalReferenceQuotes({
        center: origin,
        fuelGrade: persisted.fuelGrade,
        currencyCode: unitConfig.currencyCode,
        pinnedBrands: persisted.brandPrefs.pinnedStationBrands,
      }),
    [origin, persisted.fuelGrade, unitConfig.currencyCode, persisted.brandPrefs.pinnedStationBrands]
  );

  const selectedStation = useMemo(() => {
    const found = stations.find((s) => s.stationId === selectedStationId);
    if (found) return found;
    return stations.find((s) => s.normalizedBrand === 'Petro-Canada') || stations[0];
  }, [stations, selectedStationId]);

  const fuelPricePerLitre = selectedStation
    ? selectedStation.pricePerLitreLocal
    : unitConfig.defaultFuelPricePerLitreLocal;

  const evaluatedRoutes = useMemo(
    () =>
      evaluateRoutes({
        rawRoutes,
        vehicle: activeVehicle,
        fuelPricePerLitreLocal: fuelPricePerLitre,
        config: unitConfig,
        roadPreferences: persisted.roadPreferences,
      }),
    [rawRoutes, activeVehicle, fuelPricePerLitre, unitConfig, persisted.roadPreferences]
  );

  // Keep selectedRouteId valid whenever routes update
  useEffect(() => {
    if (evaluatedRoutes.length === 0) return;
    const exists = evaluatedRoutes.some((r) => r.routeId === selectedRouteId);
    if (!exists) {
      setSelectedRouteId(evaluatedRoutes[0].routeId);
    }
  }, [evaluatedRoutes, selectedRouteId]);

  const loadRoutesFor = useCallback(
    async (nextOrigin, nextDest, nextPresetId, nextRoadPrefs) => {
      setIsLoadingRoutes(true);
      const res = await fetchKeylessRoutes({
        origin: nextOrigin,
        destination: nextDest,
        presetId: nextPresetId,
        roadPreferences: nextRoadPrefs,
      });
      setRawRoutes(res.routes);
      setRouteSourceNote(res.note);
      if (res.routes.length > 0) {
        setSelectedRouteId(res.routes[0].routeId);
      }
      setIsLoadingRoutes(false);
    },
    []
  );

  const handleSelectDestination = useCallback(
    (place, nextPresetId) => {
      setDestination(place);
      setPresetId(nextPresetId);
      setReplayTrip(null);
      loadRoutesFor(origin, place, nextPresetId, persisted.roadPreferences);
    },
    [origin, persisted.roadPreferences, loadRoutesFor]
  );

  const handleUpdateRoadPreferences = useCallback(
    (nextPrefs) => {
      setPersisted((prev) => ({ ...prev, roadPreferences: nextPrefs }));
      loadRoutesFor(origin, destination, presetId, nextPrefs);
    },
    [origin, destination, presetId, loadRoutesFor]
  );

  const handleStartDrive = useCallback(
    (explicitRoute) => {
      const route =
        explicitRoute ||
        evaluatedRoutes.find((r) => r.routeId === selectedRouteId) ||
        evaluatedRoutes[0];
      if (!route || !Array.isArray(route.points) || route.points.length < 2) return;
      setReplayTrip(null);
      setShowWelcome(false);
      setActiveTab('cockpit');
      setDriveState({
        isActive: true,
        isPaused: false,
        isIdling: false,
        simSpeed: 15,
        progress: 0,
        distanceKm: 0,
        elapsedSeconds: 0,
        idleSeconds: 0,
        fuelUsedLitres: 0,
        idleFuelLitres: 0,
        currentSpeedKmh: route.highwayFraction >= 0.5 ? 78 : 42,
        position: route.points[0],
        routeSnapshot: route,
      });
    },
    [evaluatedRoutes, selectedRouteId]
  );

  const finishAndSaveTrip = useCallback(
    (snapshotDrive) => {
      const route = snapshotDrive.routeSnapshot;
      if (!route) {
        setDriveState(INITIAL_DRIVE_STATE);
        return;
      }
      const dist = Math.max(0.1, snapshotDrive.distanceKm);
      const newTrip = {
        id: `trip_${Date.now()}`,
        tripNumber: persisted.trips.length + 1,
        vehicleId: activeVehicle.id,
        vehicleLabel: getVehicleDisplayTitle(activeVehicle),
        originLabel: origin.title,
        destinationLabel: destination.title,
        distanceKm: dist,
        durationSeconds: Math.max(60, Math.round(snapshotDrive.elapsedSeconds)),
        idleSeconds: Math.round(snapshotDrive.idleSeconds),
        fuelUsedLitres: Math.max(0.01, snapshotDrive.fuelUsedLitres),
        idleFuelLitres: snapshotDrive.idleFuelLitres,
        fuelPricePerLitreLocal: fuelPricePerLitre,
        currencyCode: unitConfig.currencyCode,
        totalCostLocal: Math.max(0.01, snapshotDrive.fuelUsedLitres) * fuelPricePerLitre,
        estimatedCostLocal: route.estimatedCostLocal,
        plannedRouteLabel: route.label,
        points: route.points,
        createdAtEpochMs: Date.now(),
        failSafeNote: '',
        wasFailSafeAdjusted: false,
      };
      setPersisted((prev) => ({
        ...prev,
        trips: [newTrip, ...prev.trips],
      }));
      setDriveState(INITIAL_DRIVE_STATE);
      setReplayTrip(newTrip);
    },
    [persisted.trips.length, activeVehicle, origin.title, destination.title, fuelPricePerLitre, unitConfig.currencyCode]
  );

  // Simulated GPS interval loop using exact FuelCostEngine.calculateIncrementalFuelBurnLitres
  useEffect(() => {
    if (!driveState.isActive || driveState.isPaused) return undefined;
    const tickMs = 250;
    const timer = setInterval(() => {
      setDriveState((prev) => {
        if (!prev.isActive || prev.isPaused || !prev.routeSnapshot) return prev;
        const route = prev.routeSnapshot;
        const simDeltaSec = (tickMs / 1000) * prev.simSpeed;
        const baseSpeedKmh =
          route.durationSeconds > 0
            ? (route.distanceKm / (route.durationSeconds / 3600))
            : 45;
        // Blend speed smoothly between city departure/arrival and highway middle
        const isMiddle = prev.progress > 0.14 && prev.progress < 0.86;
        const cruiseSpeed =
          isMiddle && route.highwayFraction >= 0.45
            ? Math.max(82, Math.min(104, baseSpeedKmh * 1.25))
            : Math.max(30, Math.min(58, baseSpeedKmh * 0.92));

        const speedKmh = prev.isIdling ? 0 : cruiseSpeed;
        const deltaKm = (speedKmh * simDeltaSec) / 3600;
        const nextDist = Math.min(route.distanceKm, prev.distanceKm + deltaKm);
        const actualDeltaKm = Math.max(0, nextDist - prev.distanceKm);
        const nextProgress = route.distanceKm > 0 ? nextDist / route.distanceKm : 1;

        const { totalLitres, idleLitres } = calculateIncrementalFuelBurnLitres({
          deltaKm: actualDeltaKm,
          deltaSeconds: simDeltaSec,
          speedKmh,
          vehicle: activeVehicle,
        });

        const nextPos = interpolateAlongPolyline(route.points, nextProgress);
        return {
          ...prev,
          progress: nextProgress,
          distanceKm: nextDist,
          elapsedSeconds: prev.elapsedSeconds + simDeltaSec,
          idleSeconds: prev.idleSeconds + (idleLitres > 0 ? simDeltaSec : 0),
          fuelUsedLitres: prev.fuelUsedLitres + totalLitres,
          idleFuelLitres: prev.idleFuelLitres + idleLitres,
          currentSpeedKmh: speedKmh,
          position: nextPos,
          isPaused: nextProgress >= 1 ? true : prev.isPaused,
        };
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, [driveState.isActive, driveState.isPaused, activeVehicle]);

  const handleSelectStation = (station) => {
    setSelectedStationId(station.stationId);
    const { updatedPrefs, suggestion } = recordStationInteraction(
      persisted.brandPrefs,
      station.stationName
    );
    setPersisted((prev) => ({ ...prev, brandPrefs: updatedPrefs }));
    if (suggestion) setBrandSuggestion(suggestion);
  };

  const handleTogglePinBrand = (brand) => {
    setPersisted((prev) => {
      const existing = prev.brandPrefs.pinnedStationBrands || [];
      const nextPinned = existing.includes(brand)
        ? existing.filter((b) => b !== brand)
        : [...existing, brand];
      return {
        ...prev,
        brandPrefs: { ...prev.brandPrefs, pinnedStationBrands: nextPinned },
      };
    });
    if (brandSuggestion?.brand === brand) setBrandSuggestion(null);
  };

  const handleSaveReceiptAndApply = ({
    stationName,
    pricePerLitreLocal,
    litres,
    totalPaidLocal,
    odometerKm,
    startMs,
    endMs,
    source,
  }) => {
    const normalizedBrand = normalizeStationBrand(stationName);
    const newReceipt = {
      id: `rec_${Date.now()}`,
      stationName,
      normalizedStationBrand: normalizedBrand,
      pricePerLitreLocal,
      currencyCode: unitConfig.currencyCode,
      litres,
      totalPaidLocal,
      odometerKm,
      source,
      createdAtEpochMs: Date.now(),
    };

    const preview = previewReceiptApplication(
      persisted.trips,
      newReceipt,
      startMs,
      endMs,
      unitConfig
    );
    const updatedMap = new Map(preview.updatedTrips.map((t) => [t.id, t]));
    const nextTrips = persisted.trips.map((t) => updatedMap.get(t.id) || t);

    const cal = calibrateFromFillUp(activeVehicle, odometerKm, litres);
    const nextVehicles = persisted.vehicles.map((v) =>
      v.id === activeVehicle.id
        ? {
            ...v,
            calibratedLPer100Km: cal.updatedCalibratedLPer100Km,
            lastOdometerKm: cal.updatedOdometerKm,
            calibrationCount: cal.didCalibrate ? (v.calibrationCount || 0) + 1 : v.calibrationCount,
          }
        : v
    );

    const { updatedPrefs, suggestion } = recordStationInteraction(
      persisted.brandPrefs,
      stationName
    );
    if (suggestion) setBrandSuggestion(suggestion);

    const savedReceipt = {
      ...newReceipt,
      tripsUpdatedCount: preview.matchingTrips.length,
      observedLPer100Km: cal.didCalibrate ? cal.observedLPer100Km : 0,
    };

    setPersisted((prev) => ({
      ...prev,
      trips: nextTrips,
      vehicles: nextVehicles,
      receipts: [savedReceipt, ...prev.receipts],
      brandPrefs: updatedPrefs,
    }));

    const parts = [
      `Saved ${stationName}`,
      preview.matchingTrips.length > 0
        ? `updated ${preview.matchingTrips.length} ${
            preview.matchingTrips.length === 1 ? 'trip' : 'trips'
          } (${formatSignedCurrency(preview.costDelta, unitConfig)})`
        : 'no trips in range',
    ];
    if (cal.didCalibrate) {
      parts.push(`calibrated to ${cal.updatedCalibratedLPer100Km.toFixed(1)} L/100km`);
    }
    return { message: parts.join(' · ') };
  };

  const handleResetDemo = useCallback(() => {
    const fresh = createFreshPersistedState();
    setPersisted(fresh);
    setDestination(PRESET_DESTINATIONS[0]);
    setPresetId(PRESET_DESTINATIONS[0].id);
    setRawRoutes(PRESET_ROUTES_BY_ID.pearson);
    setSelectedRouteId(PRESET_ROUTES_BY_ID.pearson[0].routeId);
    setRouteSourceNote('Captured from OSRM · Keyless OSM');
    setSelectedStationId(null);
    setBrandSuggestion(null);
    setDriveState(INITIAL_DRIVE_STATE);
    setReplayTrip(null);
    setActiveTab('cockpit');
    setShowWelcome(true);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      handleResetDemo();
    }
  }, [resetSignal, handleResetDemo]);

  // Handle interactive scenario quick-launchers from the portfolio case study column
  useEffect(() => {
    if (!scenarioCommand || scenarioCommand.seq === lastScenarioSeqRef.current) return;
    lastScenarioSeqRef.current = scenarioCommand.seq;
    setShowWelcome(false);
    setShowStationSheet(false);

    if (scenarioCommand.id === 'compare-airport') {
      setDriveState(INITIAL_DRIVE_STATE);
      setReplayTrip(null);
      setActiveTab('cockpit');
      setDestination(PRESET_DESTINATIONS[0]);
      setPresetId('pearson');
      setRawRoutes(PRESET_ROUTES_BY_ID.pearson);
      setSelectedRouteId(PRESET_ROUTES_BY_ID.pearson[0].routeId);
      setRouteSourceNote('Captured from OSRM · Keyless OSM');
      setPersisted((prev) => ({ ...prev, activeVehicleId: 'demo_civic_2023' }));
    } else if (scenarioCommand.id === 'switch-hybrid') {
      setDriveState(INITIAL_DRIVE_STATE);
      setReplayTrip(null);
      setActiveTab('cockpit');
      const hybrid = persisted.vehicles.find((v) => v.fuelType === 'HYBRID');
      if (hybrid) {
        setPersisted((prev) => ({ ...prev, activeVehicleId: hybrid.id }));
      }
      setDestination(PRESET_DESTINATIONS[1]); // Scarborough DVP vs City shows hybrid idle drop sharply
      setPresetId('scarborough');
      setRawRoutes(PRESET_ROUTES_BY_ID.scarborough);
      setSelectedRouteId(PRESET_ROUTES_BY_ID.scarborough[0].routeId);
      setRouteSourceNote('Captured from OSRM · Keyless OSM');
    } else if (scenarioCommand.id === 'simulate-drive') {
      const targetRoutes = PRESET_ROUTES_BY_ID.pearson;
      setDestination(PRESET_DESTINATIONS[0]);
      setPresetId('pearson');
      setRawRoutes(targetRoutes);
      const evals = evaluateRoutes({
        rawRoutes: targetRoutes,
        vehicle: activeVehicle,
        fuelPricePerLitreLocal: fuelPricePerLitre,
        config: unitConfig,
        roadPreferences: persisted.roadPreferences,
      });
      setSelectedRouteId(evals[0].routeId);
      handleStartDrive(evals[0]);
    } else if (scenarioCommand.id === 'reconcile-receipt') {
      setDriveState(INITIAL_DRIVE_STATE);
      setReplayTrip(null);
      setPersisted((prev) => ({ ...prev, unitConfigId: DEFAULT_UNIT_CONFIG.id }));
      setSelectedStationId(null);
      setActiveTab('receipts');
      setPrefillSampleId('sample_costco');
      setReceiptComposerSignal((n) => n + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarioCommand]);

  if (showWelcome) {
    return <AuthWelcomeView onEnterGuest={() => setShowWelcome(false)} />;
  }

  return (
    <div className="br-app-shell">
      <div className="br-app-content">
        {activeTab === 'cockpit' && (
          <CockpitTab
            origin={origin}
            destination={destination}
            onSelectDestination={handleSelectDestination}
            routes={evaluatedRoutes}
            selectedRouteId={selectedRouteId}
            onSelectRoute={setSelectedRouteId}
            routeSourceNote={routeSourceNote}
            isLoadingRoutes={isLoadingRoutes}
            activeVehicle={activeVehicle}
            selectedStation={selectedStation}
            fuelPricePerLitre={fuelPricePerLitre}
            unitConfig={unitConfig}
            roadPreferences={persisted.roadPreferences}
            onToggleAvoidHighways={() =>
              handleUpdateRoadPreferences({
                ...persisted.roadPreferences,
                avoidHighways: !persisted.roadPreferences.avoidHighways,
              })
            }
            onOpenGarage={() => setActiveTab('garage')}
            onOpenStationPicker={() => setShowStationSheet(true)}
            stations={stations}
            showStationSheet={showStationSheet}
            driveState={driveState}
            onStartDrive={() => handleStartDrive()}
            onTogglePauseDrive={() =>
              setDriveState((prev) => ({ ...prev, isPaused: !prev.isPaused }))
            }
            onToggleIdleTraffic={() =>
              setDriveState((prev) => ({ ...prev, isIdling: !prev.isIdling }))
            }
            onChangeSimSpeed={(mult) =>
              setDriveState((prev) => ({ ...prev, simSpeed: mult }))
            }
            onEndAndSaveDrive={() => finishAndSaveTrip(driveState)}
            replayTrip={replayTrip}
            onCloseReplay={() => setReplayTrip(null)}
            brandSuggestion={brandSuggestion}
            onAcceptBrandSuggestion={handleTogglePinBrand}
            onDismissBrandSuggestion={() => setBrandSuggestion(null)}
          />
        )}

        {activeTab === 'trips' && (
          <TripsTab
            trips={persisted.trips}
            unitConfig={unitConfig}
            onReplayTrip={(trip) => {
              setReplayTrip(trip);
              setActiveTab('cockpit');
            }}
            onDeleteTrip={(tripId) => {
              setPersisted((prev) => ({
                ...prev,
                trips: prev.trips.filter((t) => t.id !== tripId),
              }));
              if (replayTrip?.id === tripId) setReplayTrip(null);
            }}
          />
        )}

        {activeTab === 'receipts' && (
          <ReceiptsTab
            receipts={persisted.receipts}
            trips={persisted.trips}
            activeVehicle={activeVehicle}
            unitConfig={unitConfig}
            onSaveReceiptAndApply={handleSaveReceiptAndApply}
            openComposerSignal={receiptComposerSignal}
            prefillSampleId={prefillSampleId}
            brandSuggestion={brandSuggestion}
            onAcceptBrandSuggestion={handleTogglePinBrand}
            onDismissBrandSuggestion={() => setBrandSuggestion(null)}
          />
        )}

        {activeTab === 'garage' && (
          <GarageTab
            vehicles={persisted.vehicles}
            activeVehicleId={activeVehicle.id}
            onSelectVehicle={(id) => {
              setPersisted((prev) => ({ ...prev, activeVehicleId: id }));
              const chosen = persisted.vehicles.find((v) => v.id === id);
              if (chosen && chosen.fuelType && chosen.fuelType !== 'HYBRID') {
                setPersisted((prev) => ({ ...prev, fuelGrade: chosen.fuelType }));
              }
            }}
            onAddVehicle={(newVeh) =>
              setPersisted((prev) => ({
                ...prev,
                vehicles: [newVeh, ...prev.vehicles],
                activeVehicleId: newVeh.id,
              }))
            }
            unitConfig={unitConfig}
            onChangeUnitConfig={(nextConfig) => {
              setPersisted((prev) => ({ ...prev, unitConfigId: nextConfig.id }));
              setSelectedStationId(null);
            }}
            roadPreferences={persisted.roadPreferences}
            onUpdateRoadPreferences={handleUpdateRoadPreferences}
            pinnedBrands={persisted.brandPrefs.pinnedStationBrands}
            onTogglePinBrand={handleTogglePinBrand}
            onOpenWelcome={() => setShowWelcome(true)}
            onResetDemo={handleResetDemo}
          />
        )}

        <StationPickerSheet
          isOpen={showStationSheet}
          onClose={() => setShowStationSheet(false)}
          stations={stations}
          selectedStationId={selectedStation?.stationId}
          onSelectStation={handleSelectStation}
          fuelGrade={persisted.fuelGrade}
          onChangeFuelGrade={(grade) => {
            setPersisted((prev) => ({ ...prev, fuelGrade: grade }));
            setSelectedStationId(null);
          }}
          unitConfig={unitConfig}
          pinnedBrands={persisted.brandPrefs.pinnedStationBrands}
          onTogglePinBrand={handleTogglePinBrand}
        />

        {driveState.isActive && driveState.progress >= 1 && (
          <div className="br-arrival-toast" role="status">
            <span>
              Arrived · {formatCurrency(driveState.fuelUsedLitres * fuelPricePerLitre, unitConfig)}
            </span>
            <button
              type="button"
              className="br-toast-link"
              onClick={() => finishAndSaveTrip(driveState)}
            >
              Save Trip
            </button>
          </div>
        )}
      </div>

      <nav className="br-bottom-nav" aria-label="BurnRate demo navigation">
        {NAV_TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`br-nav-item ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                setShowStationSheet(false);
                setActiveTab(id);
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon sx={{ fontSize: 20 }} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default BurnRateDemoApp;
