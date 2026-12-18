import React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import CheckIcon from '@mui/icons-material/Check';
import { PUMP_FUEL_GRADES } from '../engine/burnRateModels';
import { formatDistance, formatFuelUnitPrice } from '../engine/fuelCostEngine';

function StationPickerSheet({
  isOpen,
  onClose,
  stations,
  selectedStationId,
  onSelectStation,
  fuelGrade,
  onChangeFuelGrade,
  unitConfig,
  pinnedBrands,
  onTogglePinBrand,
}) {
  if (!isOpen) return null;

  return (
    <div className="br-sheet-backdrop" role="dialog" aria-modal="true" aria-label="Select fuel station">
      <button
        type="button"
        className="br-sheet-scrim-btn"
        onClick={onClose}
        aria-label="Close station picker"
      />
      <div className="br-sheet-panel">
        <div className="br-sheet-handle" aria-hidden="true" />
        <div className="br-sheet-header">
          <div>
            <h4 className="br-sheet-title">Fuel Price &amp; Station</h4>
            <p className="br-sheet-sub">
              Regional benchmark offsets · {unitConfig.shortLabel}
            </p>
          </div>
          <button
            type="button"
            className="br-icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </button>
        </div>

        <div className="br-segmented-row" role="group" aria-label="Fuel grade">
          {PUMP_FUEL_GRADES.map((grade) => (
            <button
              key={grade.id}
              type="button"
              className={`br-seg-btn ${fuelGrade === grade.id ? 'is-active' : ''}`}
              onClick={() => onChangeFuelGrade(grade.id)}
            >
              {grade.shortLabel}
            </button>
          ))}
        </div>

        <div className="br-sheet-list">
          {stations.map((station) => {
            const isSelected = station.stationId === selectedStationId;
            const isPinned = pinnedBrands.includes(station.normalizedBrand);
            return (
              <div
                key={station.stationId}
                className={`br-station-row ${isSelected ? 'is-selected' : ''}`}
              >
                <button
                  type="button"
                  className="br-station-main"
                  onClick={() => {
                    onSelectStation(station);
                    onClose();
                  }}
                >
                  <div className="br-station-name-line">
                    <span className="br-station-name">{station.stationName}</span>
                    {isPinned && <span className="br-inline-meta-accent">Pinned</span>}
                  </div>
                  <div className="br-station-meta">
                    {formatDistance(station.distanceFromSearchKm, unitConfig.distanceUnit)} ·{' '}
                    {station.updatedHint}
                  </div>
                </button>
                <div className="br-station-right">
                  <span className="br-station-price br-tabular">
                    {formatFuelUnitPrice(station.pricePerLitreLocal, unitConfig, false)}
                  </span>
                  <button
                    type="button"
                    className={`br-icon-btn-sm ${isPinned ? 'is-pinned' : ''}`}
                    onClick={() => onTogglePinBrand(station.normalizedBrand)}
                    aria-label={isPinned ? `Unpin ${station.normalizedBrand}` : `Pin ${station.normalizedBrand}`}
                    title={isPinned ? 'Unpin brand' : 'Pin preferred brand'}
                  >
                    {isPinned ? (
                      <PushPinIcon sx={{ fontSize: 15 }} />
                    ) : (
                      <PushPinOutlinedIcon sx={{ fontSize: 15 }} />
                    )}
                  </button>
                  {isSelected && <CheckIcon sx={{ fontSize: 16, color: '#10B981' }} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default StationPickerSheet;
