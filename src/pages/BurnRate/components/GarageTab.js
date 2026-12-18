import React, { useMemo, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import {
  FUEL_GRADES,
  REGION_PRESETS,
  getFuelGradeInfo,
  getVehicleDisplayTitle,
} from '../engine/burnRateModels';
import { formatEfficiency, getCalibrationFactor } from '../engine/fuelCostEngine';
import { CURATED_VEHICLE_CATALOG, createVehicleFromCatalog } from '../data/vehicleCatalog';

function GarageTab({
  vehicles,
  activeVehicleId,
  onSelectVehicle,
  onAddVehicle,
  unitConfig,
  onChangeUnitConfig,
  roadPreferences,
  onUpdateRoadPreferences,
  pinnedBrands,
  onTogglePinBrand,
  onOpenWelcome,
  onResetDemo,
}) {
  const [addingMode, setAddingMode] = useState(null); // null | 'catalog' | 'custom'
  const [selectedMake, setSelectedMake] = useState('Toyota');
  const [selectedEntryId, setSelectedEntryId] = useState('toyota_prius');
  const [year, setYear] = useState(2024);

  const [customMake, setCustomMake] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [customCity, setCustomCity] = useState('8.5');
  const [customHwy, setCustomHwy] = useState('6.5');
  const [customIdle, setCustomIdle] = useState('0.75');
  const [customFuel, setCustomFuel] = useState('REGULAR');

  const makes = useMemo(
    () => Array.from(new Set(CURATED_VEHICLE_CATALOG.map((v) => v.make))),
    []
  );

  const modelsForMake = useMemo(
    () => CURATED_VEHICLE_CATALOG.filter((v) => v.make === selectedMake),
    [selectedMake]
  );

  const handleMakeChange = (nextMake) => {
    setSelectedMake(nextMake);
    const first = CURATED_VEHICLE_CATALOG.find((v) => v.make === nextMake);
    if (first) setSelectedEntryId(first.id);
  };

  const handleAddFromCatalog = (e) => {
    e.preventDefault();
    const entry = CURATED_VEHICLE_CATALOG.find((v) => v.id === selectedEntryId);
    if (!entry) return;
    const newVeh = createVehicleFromCatalog(entry, Number(year) || 2024);
    onAddVehicle(newVeh);
    setAddingMode(null);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const city = Math.min(40, Math.max(1.5, Number(customCity) || 8.5));
    const hwy = Math.min(40, Math.max(1.5, Number(customHwy) || 6.5));
    const comb = Number((city * 0.55 + hwy * 0.45).toFixed(1));
    const idle = Math.min(3.5, Math.max(0.05, Number(customIdle) || 0.75));
    onAddVehicle({
      id: `veh_custom_${Date.now()}`,
      year: Number(year) || 2024,
      make: customMake.trim() || 'Custom',
      model: customModel.trim() || 'Vehicle',
      trim: 'Custom Profile',
      nickname: '',
      fuelType: customFuel,
      factoryCityLPer100Km: city,
      factoryHwyLPer100Km: hwy,
      factoryCombinedLPer100Km: comb,
      calibratedLPer100Km: comb,
      idleBurnLPerHour: idle,
      lastOdometerKm: 15000,
      calibrationCount: 0,
    });
    setAddingMode(null);
    setCustomMake('');
    setCustomModel('');
  };

  return (
    <div className="br-tab-scroll">
      <div className="br-tab-header">
        <h3 className="br-tab-title">Garage &amp; Settings</h3>
        <p className="br-tab-sub">Demo mode · Guest session stored locally.</p>
      </div>

      <div className="br-section-row">
        <span className="br-section-label">Vehicles</span>
        {!addingMode && (
          <button
            type="button"
            className="br-inline-action-btn"
            onClick={() => setAddingMode('catalog')}
          >
            <AddIcon sx={{ fontSize: 15 }} />
            <span>Add Vehicle</span>
          </button>
        )}
      </div>

      {addingMode && (
        <form
          className="br-composer-card"
          onSubmit={addingMode === 'catalog' ? handleAddFromCatalog : handleAddCustom}
        >
          <div className="br-sheet-header">
            <h4 className="br-sheet-title">Add Vehicle</h4>
            <button
              type="button"
              className="br-icon-btn"
              onClick={() => setAddingMode(null)}
              aria-label="Close add vehicle form"
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </button>
          </div>
          <div className="br-segmented-row">
            <button
              type="button"
              className={`br-seg-btn ${addingMode === 'catalog' ? 'is-active' : ''}`}
              onClick={() => setAddingMode('catalog')}
            >
              Curated Catalog
            </button>
            <button
              type="button"
              className={`br-seg-btn ${addingMode === 'custom' ? 'is-active' : ''}`}
              onClick={() => setAddingMode('custom')}
            >
              Custom
            </button>
          </div>

          {addingMode === 'catalog' ? (
            <>
              <div className="br-field-row">
                <label className="br-field">
                  <span className="br-field-label">Make</span>
                  <select
                    className="br-input"
                    value={selectedMake}
                    onChange={(e) => handleMakeChange(e.target.value)}
                  >
                    {makes.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="br-field br-field-narrow">
                  <span className="br-field-label">Year</span>
                  <input
                    type="number"
                    min="2005"
                    max="2026"
                    className="br-input br-tabular"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  />
                </label>
              </div>
              <label className="br-field">
                <span className="br-field-label">Model &amp; trim</span>
                <select
                  className="br-input"
                  value={selectedEntryId}
                  onChange={(e) => setSelectedEntryId(e.target.value)}
                >
                  {modelsForMake.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.model} — {entry.trim} ({entry.comb.toFixed(1)} L/100km)
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <>
              <div className="br-field-row">
                <label className="br-field">
                  <span className="br-field-label">Make</span>
                  <input
                    type="text"
                    className="br-input"
                    value={customMake}
                    onChange={(e) => setCustomMake(e.target.value)}
                    placeholder="Subaru"
                    required
                  />
                </label>
                <label className="br-field">
                  <span className="br-field-label">Model</span>
                  <input
                    type="text"
                    className="br-input"
                    value={customModel}
                    onChange={(e) => setCustomModel(e.target.value)}
                    placeholder="Outback"
                    required
                  />
                </label>
              </div>
              <div className="br-field-row">
                <label className="br-field">
                  <span className="br-field-label">City (L/100km)</span>
                  <input
                    type="number"
                    step="0.1"
                    className="br-input br-tabular"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                  />
                </label>
                <label className="br-field">
                  <span className="br-field-label">Hwy (L/100km)</span>
                  <input
                    type="number"
                    step="0.1"
                    className="br-input br-tabular"
                    value={customHwy}
                    onChange={(e) => setCustomHwy(e.target.value)}
                  />
                </label>
                <label className="br-field">
                  <span className="br-field-label">Idle (L/hr)</span>
                  <input
                    type="number"
                    step="0.05"
                    className="br-input br-tabular"
                    value={customIdle}
                    onChange={(e) => setCustomIdle(e.target.value)}
                  />
                </label>
              </div>
              <label className="br-field">
                <span className="br-field-label">Fuel grade</span>
                <select
                  className="br-input"
                  value={customFuel}
                  onChange={(e) => setCustomFuel(e.target.value)}
                >
                  {FUEL_GRADES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.displayName}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <button type="submit" className="br-primary-btn">
            Save to Garage
          </button>
        </form>
      )}

      <div className="br-stack-list">
        {vehicles.map((veh) => {
          const isActive = veh.id === activeVehicleId;
          const factor = getCalibrationFactor(veh);
          const gradeInfo = getFuelGradeInfo(veh.fuelType);
          return (
            <button
              key={veh.id}
              type="button"
              className={`br-vehicle-card ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectVehicle(veh.id)}
            >
              <div className="br-list-card-top">
                <div className="br-truncate">
                  <div className="br-item-title br-truncate">{getVehicleDisplayTitle(veh)}</div>
                  <div className="br-item-sub">
                    {veh.trim} · {gradeInfo.shortLabel}
                  </div>
                </div>
                <div className="br-vehicle-right">
                  {isActive && <CheckIcon sx={{ fontSize: 16, color: '#10B981' }} />}
                </div>
              </div>
              <div className="br-item-meta-line br-tabular">
                <span>
                  City {formatEfficiency(veh.factoryCityLPer100Km, unitConfig.efficiencyUnit)}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Hwy {formatEfficiency(veh.factoryHwyLPer100Km, unitConfig.efficiencyUnit)}
                </span>
                <span aria-hidden="true">·</span>
                <span>Idle {veh.idleBurnLPerHour.toFixed(2)} L/hr</span>
              </div>
              <div className="br-cal-line br-tabular">
                <span>
                  Calibrated:{' '}
                  <strong className="br-text-emerald">
                    {formatEfficiency(veh.calibratedLPer100Km, unitConfig.efficiencyUnit)}
                  </strong>{' '}
                  ({factor.toFixed(2)}× factory)
                </span>
                <span>{Math.round(veh.lastOdometerKm || 0).toLocaleString()} km</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="br-section-label">Region &amp; Units</div>
      <select
        className="br-input"
        value={unitConfig.id}
        onChange={(e) => {
          const next = REGION_PRESETS.find((r) => r.id === e.target.value);
          if (next) onChangeUnitConfig(next);
        }}
        aria-label="Region and unit profile"
      >
        {REGION_PRESETS.map((preset) => (
          <option key={preset.id} value={preset.id}>
            {preset.label}
          </option>
        ))}
      </select>

      <div className="br-section-label">Road Preferences</div>
      <div className="br-toggle-list">
        {[
          { key: 'avoidHighways', label: 'Avoid highways when comparing' },
          { key: 'avoidTolls', label: 'Avoid toll roads' },
          { key: 'avoidFerries', label: 'Avoid ferries' },
        ].map((item) => (
          <label key={item.key} className="br-toggle-row">
            <span>{item.label}</span>
            <input
              type="checkbox"
              checked={Boolean(roadPreferences[item.key])}
              onChange={(e) =>
                onUpdateRoadPreferences({ ...roadPreferences, [item.key]: e.target.checked })
              }
            />
          </label>
        ))}
      </div>

      <div className="br-section-label">Pinned Station Brands</div>
      {pinnedBrands.length === 0 ? (
        <p className="br-muted-caption">
          None pinned yet. Pick a station or save 2 receipts from the same chain to trigger a
          suggestion.
        </p>
      ) : (
        <div className="br-pinned-row">
          {pinnedBrands.map((brand) => (
            <button
              key={brand}
              type="button"
              className="br-seg-btn is-active"
              onClick={() => onTogglePinBrand(brand)}
              title={`Unpin ${brand}`}
            >
              {brand} ×
            </button>
          ))}
        </div>
      )}

      <div className="br-garage-footer">
        <button type="button" className="br-small-outline-btn" onClick={onOpenWelcome}>
          View Welcome Screen
        </button>
        <button type="button" className="br-small-outline-btn" onClick={onResetDemo}>
          <RestartAltIcon sx={{ fontSize: 15 }} />
          <span>Reset Demo</span>
        </button>
      </div>
    </div>
  );
}

export default GarageTab;
