import React from 'react';
import ReplayIcon from '@mui/icons-material/Replay';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { formatRecordCurrency, getCurrencySymbol } from '../engine/burnRateModels';
import {
  formatDistance,
  formatDuration,
  formatSignedCurrency,
  formatVolume,
} from '../engine/fuelCostEngine';
import { formatShortDate } from '../engine/calibrationAndReceipts';

function TripsTab({ trips, unitConfig, onReplayTrip, onDeleteTrip }) {
  const totalDistanceKm = trips.reduce((sum, t) => sum + (t.distanceKm || 0), 0);
  const totalFuelL = trips.reduce((sum, t) => sum + (t.fuelUsedLitres || 0), 0);
  const totalIdleL = trips.reduce((sum, t) => sum + (t.idleFuelLitres || 0), 0);

  return (
    <div className="br-tab-scroll">
      <div className="br-tab-header">
        <h3 className="br-tab-title">Trip History</h3>
        <p className="br-tab-sub">Saved locally in this guest demo session.</p>
      </div>

      <div className="br-summary-strip br-tabular">
        <div>
          <div className="br-summary-val">{trips.length}</div>
          <div className="br-summary-lbl">Trips</div>
        </div>
        <div>
          <div className="br-summary-val">
            {formatDistance(totalDistanceKm, unitConfig.distanceUnit)}
          </div>
          <div className="br-summary-lbl">Distance</div>
        </div>
        <div>
          <div className="br-summary-val">
            {formatVolume(totalFuelL, unitConfig.fuelVolumeUnit)}
          </div>
          <div className="br-summary-lbl">Fuel ({totalFuelL > 0 ? Math.round((totalIdleL / totalFuelL) * 100) : 0}% idle)</div>
        </div>
      </div>

      {trips.length === 0 ? (
        <div className="br-empty-card">
          <div className="br-empty-title">No saved trips yet</div>
          <p className="br-empty-body">
            Start a simulated drive from the Cockpit tab and tap End &amp; Save to record a trip here.
          </p>
        </div>
      ) : (
        <div className="br-stack-list">
          {trips.map((trip) => {
            const hasEstimate = Number.isFinite(trip.estimatedCostLocal);
            const delta = hasEstimate ? trip.totalCostLocal - trip.estimatedCostLocal : 0;
            const sym = getCurrencySymbol(trip.currencyCode);
            return (
              <article key={trip.id} className="br-list-card">
                <div className="br-list-card-top">
                  <div className="br-truncate">
                    <div className="br-item-title br-truncate">{trip.destinationLabel}</div>
                    <div className="br-item-sub br-truncate">
                      {trip.originLabel} · {formatShortDate(trip.createdAtEpochMs)}
                    </div>
                  </div>
                  <div className="br-cost-col br-tabular">
                    <div className="br-item-cost">
                      {formatRecordCurrency(trip.totalCostLocal, trip.currencyCode)}
                      <span className="br-item-ccy"> {trip.currencyCode}</span>
                    </div>
                    {hasEstimate && (
                      <div className="br-item-sub">
                        vs. est. {formatSignedCurrency(delta, { currencyCode: trip.currencyCode, currencySymbol: sym })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="br-item-meta-line br-tabular">
                  <span>{formatDistance(trip.distanceKm, unitConfig.distanceUnit)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDuration((trip.durationSeconds || 60) / 60)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatVolume(trip.fuelUsedLitres, unitConfig.fuelVolumeUnit)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="br-text-amber">
                    {formatVolume(trip.idleFuelLitres || 0, unitConfig.fuelVolumeUnit)} idle
                  </span>
                </div>

                <div className="br-item-sub">{trip.vehicleLabel} · {trip.plannedRouteLabel}</div>

                {trip.failSafeNote && (
                  <p className="br-reconcile-note">{trip.failSafeNote}</p>
                )}

                <div className="br-item-actions">
                  {Array.isArray(trip.points) && trip.points.length >= 2 && (
                    <button
                      type="button"
                      className="br-inline-action-btn"
                      onClick={() => onReplayTrip(trip)}
                    >
                      <ReplayIcon sx={{ fontSize: 15 }} />
                      <span>Replay on Map</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="br-inline-danger-btn"
                    onClick={() => onDeleteTrip(trip.id)}
                    aria-label={`Delete trip to ${trip.destinationLabel}`}
                  >
                    <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TripsTab;
