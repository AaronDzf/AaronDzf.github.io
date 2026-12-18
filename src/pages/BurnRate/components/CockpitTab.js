import React, { useEffect, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import StopIcon from '@mui/icons-material/Stop';
import TrafficIcon from '@mui/icons-material/Traffic';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import {
  formatRecordCurrency,
  getCurrencySymbol,
  getVehicleShortLabel,
} from '../engine/burnRateModels';
import {
  formatCurrency,
  formatDistance,
  formatDuration,
  formatEfficiency,
  formatFuelUnitPrice,
  formatSignedCurrency,
  formatSpeed,
  formatVolume,
} from '../engine/fuelCostEngine';
import { PRESET_DESTINATIONS } from '../data/presetRoutes';
import { searchKeylessPlaces } from '../services/keylessRouting';
import LeafletMapCanvas from './LeafletMapCanvas';

const SPEED_OPTIONS = [5, 15, 40];

function CockpitTab({
  origin,
  destination,
  onSelectDestination,
  routes,
  selectedRouteId,
  onSelectRoute,
  routeSourceNote,
  isLoadingRoutes,
  activeVehicle,
  selectedStation,
  fuelPricePerLitre,
  unitConfig,
  roadPreferences,
  onToggleAvoidHighways,
  onOpenGarage,
  onOpenStationPicker,
  stations,
  showStationSheet,
  driveState,
  onStartDrive,
  onTogglePauseDrive,
  onToggleIdleTraffic,
  onChangeSimSpeed,
  onEndAndSaveDrive,
  replayTrip,
  onCloseReplay,
  brandSuggestion,
  onAcceptBrandSuggestion,
  onDismissBrandSuggestion,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [recenterSignal, setRecenterSignal] = useState(0);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRemoteResults([]);
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    setIsSearching(true);
    const timer = setTimeout(async () => {
      const hits = await searchKeylessPlaces(trimmed, origin, controller.signal);
      if (!controller.signal.aborted) {
        setRemoteResults(hits);
        setIsSearching(false);
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen, origin]);

  const selectedRoute = routes.find((r) => r.routeId === selectedRouteId) || routes[0] || null;

  const filteredPresets = query.trim()
    ? PRESET_DESTINATIONS.filter((p) =>
        `${p.title} ${p.subtitle}`.toLowerCase().includes(query.trim().toLowerCase())
      )
    : PRESET_DESTINATIONS;

  const handlePickPlace = (place, isPreset) => {
    onSelectDestination(place, isPreset ? place.id : null);
    setSearchOpen(false);
    setQuery('');
    setRemoteResults([]);
  };

  return (
    <div className="br-cockpit-root">
      <LeafletMapCanvas
        routes={routes}
        selectedRouteId={selectedRouteId}
        origin={origin}
        destination={destination}
        onSelectRoute={onSelectRoute}
        driveState={driveState}
        replayTrip={replayTrip}
        stations={stations}
        showStations={showStationSheet}
        recenterSignal={recenterSignal}
      />

      {/* Top overlay: Pre-trip search OR Live Drive header OR Replay header */}
      {!driveState.isActive && !replayTrip && (
        <div className="br-cockpit-top">
          <div className="br-search-card">
            <div className="br-origin-line">
              <span className="br-route-dot br-route-dot-origin" aria-hidden="true" />
              <span className="br-origin-text">{origin.title}, Toronto</span>
              <span className="br-demo-tag">Guest</span>
            </div>
            <div className="br-dest-row">
              <SearchIcon sx={{ fontSize: 16, color: '#94A3B8', flexShrink: 0 }} />
              {searchOpen ? (
                <input
                  type="text"
                  className="br-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search destination (Photon OSM)..."
                  autoFocus
                  aria-label="Search destination"
                />
              ) : (
                <button
                  type="button"
                  className="br-dest-trigger"
                  onClick={() => setSearchOpen(true)}
                >
                  {destination.title}
                </button>
              )}
              {searchOpen ? (
                <button
                  type="button"
                  className="br-icon-btn-sm"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  aria-label="Close search"
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </button>
              ) : (
                <button
                  type="button"
                  className="br-icon-btn-sm"
                  onClick={() => setRecenterSignal((n) => n + 1)}
                  aria-label="Recenter map"
                  title="Recenter route"
                >
                  <MyLocationIcon sx={{ fontSize: 15 }} />
                </button>
              )}
            </div>

            {searchOpen && (
              <div className="br-search-dropdown">
                <div className="br-dropdown-heading">Quick GTA Presets</div>
                {filteredPresets.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    className="br-dropdown-item"
                    onClick={() => handlePickPlace(place, true)}
                  >
                    <span className="br-dropdown-title">{place.title}</span>
                    <span className="br-dropdown-sub">{place.subtitle}</span>
                  </button>
                ))}
                {query.trim().length >= 2 && (
                  <>
                    <div className="br-dropdown-heading">
                      {isSearching ? 'Searching OpenStreetMap…' : 'OpenStreetMap Results'}
                    </div>
                    {!isSearching && remoteResults.length === 0 && (
                      <div className="br-dropdown-empty">No live matches found.</div>
                    )}
                    {remoteResults.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        className="br-dropdown-item"
                        onClick={() => handlePickPlace(place, false)}
                      >
                        <span className="br-dropdown-title">{place.title}</span>
                        {place.subtitle && (
                          <span className="br-dropdown-sub">{place.subtitle}</span>
                        )}
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="br-context-bar">
            <button type="button" className="br-context-btn" onClick={onOpenGarage}>
              <DirectionsCarIcon sx={{ fontSize: 14, color: '#10B981', flexShrink: 0 }} />
              <span className="br-truncate">
                {getVehicleShortLabel(activeVehicle)} ·{' '}
                {formatEfficiency(activeVehicle.calibratedLPer100Km, unitConfig.efficiencyUnit)}
              </span>
            </button>
            <button type="button" className="br-context-btn" onClick={onOpenStationPicker}>
              <LocalGasStationIcon sx={{ fontSize: 14, color: '#F59E0B', flexShrink: 0 }} />
              <span className="br-truncate br-tabular">
                {selectedStation ? selectedStation.normalizedBrand : 'Ref'} ·{' '}
                {formatFuelUnitPrice(fuelPricePerLitre, unitConfig, false)}
              </span>
            </button>
          </div>
        </div>
      )}

      {driveState.isActive && (
        <div className="br-cockpit-top">
          <div className="br-live-banner">
            <div className="br-live-banner-row">
              <div className="br-truncate">
                <div className="br-live-dest br-truncate">To {destination.title}</div>
                <div className="br-live-sub">
                  {driveState.isIdling
                    ? 'Stopped in traffic · Idle burn active'
                    : driveState.isPaused
                    ? 'Simulation paused'
                    : `Simulated GPS · ${driveState.simSpeed}× speed`}
                </div>
              </div>
              <div className="br-speed-seg" role="group" aria-label="Simulation speed">
                {SPEED_OPTIONS.map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    className={`br-speed-btn ${driveState.simSpeed === mult ? 'is-active' : ''}`}
                    onClick={() => onChangeSimSpeed(mult)}
                  >
                    {mult}×
                  </button>
                ))}
              </div>
            </div>
            <div className="br-progress-track" aria-hidden="true">
              <div
                className="br-progress-fill"
                style={{ transform: `scaleX(${Math.min(1, Math.max(0.01, driveState.progress))})` }}
              />
            </div>
          </div>
        </div>
      )}

      {replayTrip && !driveState.isActive && (
        <div className="br-cockpit-top">
          <div className="br-replay-header">
            <div className="br-truncate">
              <div className="br-live-dest br-truncate">
                Replay: {replayTrip.destinationLabel}
              </div>
              <div className="br-live-sub">{replayTrip.plannedRouteLabel}</div>
            </div>
            <button type="button" className="br-small-outline-btn" onClick={onCloseReplay}>
              Done
            </button>
          </div>
        </div>
      )}

      {/* Learned brand suggestion banner */}
      {brandSuggestion && !driveState.isActive && (
        <div className="br-suggestion-toast" role="status">
          <div className="br-suggestion-text">
            Used <strong>{brandSuggestion.brand}</strong> {brandSuggestion.fillCount} times (
            {Math.round(brandSuggestion.share * 100)}%). Pin as preferred?
          </div>
          <div className="br-suggestion-actions">
            <button
              type="button"
              className="br-toast-link"
              onClick={() => onAcceptBrandSuggestion(brandSuggestion.brand)}
            >
              Pin
            </button>
            <button type="button" className="br-toast-dismiss" onClick={onDismissBrandSuggestion}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Bottom Deck */}
      <div className="br-cockpit-bottom">
        {replayTrip && !driveState.isActive ? (
          <div className="br-deck-card">
            <div className="br-hud-top-line">
              <div>
                <div className="br-hud-caption">Recorded Trip Cost</div>
                <div className="br-hud-cost br-tabular">
                  {formatRecordCurrency(replayTrip.totalCostLocal, replayTrip.currencyCode)}{' '}
                  <span className="br-hud-ccy">{replayTrip.currencyCode}</span>
                </div>
              </div>
              {Number.isFinite(replayTrip.estimatedCostLocal) && (
                <div className="br-hud-delta br-tabular">
                  vs. est.{' '}
                  {formatSignedCurrency(
                    replayTrip.totalCostLocal - replayTrip.estimatedCostLocal,
                    {
                      currencyCode: replayTrip.currencyCode,
                      currencySymbol: getCurrencySymbol(replayTrip.currencyCode),
                    }
                  )}
                </div>
              )}
            </div>
            <div className="br-hud-metrics">
              <div>
                <div className="br-metric-val br-tabular">
                  {formatDistance(replayTrip.distanceKm, unitConfig.distanceUnit)}
                </div>
                <div className="br-metric-lbl">Distance</div>
              </div>
              <div>
                <div className="br-metric-val br-tabular">
                  {formatVolume(replayTrip.fuelUsedLitres, unitConfig.fuelVolumeUnit)}
                </div>
                <div className="br-metric-lbl">Fuel Used</div>
              </div>
              <div>
                <div className="br-metric-val br-tabular br-text-amber">
                  {formatVolume(replayTrip.idleFuelLitres, unitConfig.fuelVolumeUnit)}
                </div>
                <div className="br-metric-lbl">Idle Burn</div>
              </div>
            </div>
            {replayTrip.failSafeNote && (
              <p className="br-replay-note">{replayTrip.failSafeNote}</p>
            )}
          </div>
        ) : driveState.isActive ? (
          <div className="br-deck-card">
            <div className="br-hud-top-line">
              <div>
                <div className="br-hud-caption">Live Trip Cost</div>
                <div className="br-hud-cost br-tabular">
                  {formatCurrency(driveState.fuelUsedLitres * fuelPricePerLitre, unitConfig)}{' '}
                  <span className="br-hud-ccy">{unitConfig.currencyCode}</span>
                </div>
              </div>
              <div className="br-hud-delta br-tabular">
                {formatDistance(driveState.distanceKm, unitConfig.distanceUnit)} /{' '}
                {formatDistance(selectedRoute?.distanceKm || driveState.distanceKm, unitConfig.distanceUnit)}
              </div>
            </div>

            <div className="br-hud-metrics">
              <div>
                <div
                  className={`br-metric-val br-tabular ${driveState.isIdling ? 'br-text-amber' : ''}`}
                >
                  {formatSpeed(driveState.currentSpeedKmh, unitConfig.distanceUnit)}
                </div>
                <div className="br-metric-lbl">
                  {driveState.isIdling ? 'Idle (≤ 5 km/h)' : driveState.currentSpeedKmh >= 70 ? 'Highway rate' : 'City rate'}
                </div>
              </div>
              <div>
                <div className="br-metric-val br-tabular">
                  {formatVolume(driveState.fuelUsedLitres, unitConfig.fuelVolumeUnit)}
                </div>
                <div className="br-metric-lbl">Total Fuel</div>
              </div>
              <div>
                <div className="br-metric-val br-tabular br-text-amber">
                  {formatCurrency(driveState.idleFuelLitres * fuelPricePerLitre, unitConfig)}
                </div>
                <div className="br-metric-lbl">
                  Idle ({formatVolume(driveState.idleFuelLitres, unitConfig.fuelVolumeUnit)})
                </div>
              </div>
            </div>

            <div className="br-hud-actions">
              <button
                type="button"
                className={`br-idle-toggle-btn ${driveState.isIdling ? 'is-active' : ''}`}
                onClick={onToggleIdleTraffic}
              >
                <TrafficIcon sx={{ fontSize: 16 }} />
                <span>{driveState.isIdling ? 'Resume Flow' : 'Red Light'}</span>
              </button>
              <button
                type="button"
                className="br-secondary-icon-btn"
                onClick={onTogglePauseDrive}
                aria-label={driveState.isPaused ? 'Resume simulation' : 'Pause simulation'}
              >
                {driveState.isPaused ? (
                  <PlayArrowIcon sx={{ fontSize: 18 }} />
                ) : (
                  <PauseIcon sx={{ fontSize: 18 }} />
                )}
              </button>
              <button type="button" className="br-end-btn" onClick={onEndAndSaveDrive}>
                <StopIcon sx={{ fontSize: 16 }} />
                <span>End &amp; Save</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="br-deck-card">
            <div className="br-deck-header">
              <span className="br-deck-heading">Route Comparison</span>
              <button
                type="button"
                className={`br-filter-toggle ${roadPreferences.avoidHighways ? 'is-active' : ''}`}
                onClick={onToggleAvoidHighways}
              >
                {roadPreferences.avoidHighways ? 'Prefer city: On' : 'Prefer city'}
              </button>
            </div>

            {isLoadingRoutes ? (
              <div className="br-deck-empty">Calculating routes via OSRM…</div>
            ) : routes.length === 0 ? (
              <div className="br-deck-empty">{routeSourceNote}</div>
            ) : (
              <div className="br-route-list">
                {routes.map((route) => {
                  const isSelected = route.routeId === selectedRouteId;
                  const tags = [];
                  if (route.isCheapest) tags.push('Lowest cost');
                  if (route.isFastest) tags.push('Fastest');
                  if (!route.isFastest) {
                    const costDiff = formatSignedCurrency(route.deltaCostVsFastestLocal, unitConfig);
                    const minDiff =
                      route.deltaMinutesVsFastest >= 0
                        ? `+${route.deltaMinutesVsFastest} min`
                        : `${route.deltaMinutesVsFastest} min`;
                    tags.push(`${costDiff} · ${minDiff}`);
                  }
                  return (
                    <button
                      key={route.routeId}
                      type="button"
                      className={`br-route-option ${isSelected ? 'is-selected' : ''} ${
                        route.isCheapest ? 'is-cheapest' : 'is-alt'
                      }`}
                      onClick={() => onSelectRoute(route.routeId)}
                    >
                      <div className="br-route-opt-top">
                        <span className="br-route-label br-truncate">{route.label}</span>
                        <span className="br-route-cost br-tabular">
                          {formatCurrency(route.estimatedCostLocal, unitConfig)}
                        </span>
                      </div>
                      <div className="br-route-opt-mid br-tabular">
                        <span>
                          {formatDistance(route.distanceKm, unitConfig.distanceUnit)} ·{' '}
                          {formatDuration(route.durationMinutes)}
                        </span>
                        <span>
                          {formatVolume(route.estimatedFuelLitres, unitConfig.fuelVolumeUnit)} · idle{' '}
                          {formatCurrency(route.estimatedIdleCostLocal, unitConfig)}
                        </span>
                      </div>
                      <div className="br-route-opt-meta">
                        <span className={route.isCheapest ? 'br-text-emerald' : 'br-text-cobalt'}>
                          {tags.join(' · ')}
                        </span>
                        <span>{Math.round(route.highwayFraction * 100)}% hwy</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className="br-primary-btn"
              disabled={!selectedRoute || isLoadingRoutes}
              onClick={onStartDrive}
            >
              <PlayArrowIcon sx={{ fontSize: 18 }} />
              <span>Start Simulated Drive</span>
            </button>
            <div className="br-deck-footnote">
              {routeSourceNote} · Map{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
              >
                © OpenStreetMap
              </a>{' '}
              &amp;{' '}
              <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">
                CARTO
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CockpitTab;
