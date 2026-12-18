import React, { useEffect, useMemo, useState } from 'react';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import {
  formatRecordCurrency,
  getCurrencySymbol,
  getVehicleDisplayTitle,
} from '../engine/burnRateModels';
import {
  formatCurrency,
  formatEfficiency,
  formatFuelUnitPrice,
  formatSignedCurrency,
  formatVolume,
} from '../engine/fuelCostEngine';
import {
  calibrateFromFillUp,
  formatShortDate,
  normalizeOcrUnitPriceToPerLitre,
  normalizeStationBrand,
  previewReceiptApplication,
  rollingLocalBounds,
} from '../engine/calibrationAndReceipts';
import { SAMPLE_RECEIPTS } from '../data/presetRoutes';

const SPAN_OPTIONS = [
  { days: 1, label: 'Today' },
  { days: 3, label: '3 days' },
  { days: 7, label: '7 days' },
  { days: 14, label: '14 days' },
];

function getSampleUnitPrice(sample, unitConfig) {
  if (unitConfig.currencyCode === 'CAD' && unitConfig.fuelVolumeUnit === 'LITRE') {
    return sample.rawUnitPrice;
  }
  const offset = sample.id === 'sample_costco' ? -0.09 : 0.0;
  if (unitConfig.currencyCode === 'USD') {
    const perGalCents = ((0.911 + offset * 0.72) * 3.785411784 * 100).toFixed(1);
    return perGalCents;
  }
  if (unitConfig.currencyCode === 'JPY') {
    return String(Math.round(175 + offset * 60));
  }
  const base = unitConfig.defaultFuelPricePerLitreLocal || 1.559;
  return ((base + offset) * 100).toFixed(1);
}

function ReceiptsTab({
  receipts,
  trips,
  activeVehicle,
  unitConfig,
  onSaveReceiptAndApply,
  openComposerSignal,
  prefillSampleId,
  brandSuggestion,
  onAcceptBrandSuggestion,
  onDismissBrandSuggestion,
}) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [mode, setMode] = useState('sample');
  const [stationName, setStationName] = useState('');
  const [rawPrice, setRawPrice] = useState('');
  const [litres, setLitres] = useState('');
  const [odometerKm, setOdometerKm] = useState('');
  const [daysSpan, setDaysSpan] = useState(7);
  const [selectedSampleId, setSelectedSampleId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const applySampleReceipt = (sample) => {
    const baseOdo = activeVehicle?.lastOdometerKm || 41820;
    const deltaKm = sample.id === 'sample_costco' ? 495 : 460;
    const sampleLitres =
      sample.id === 'sample_costco'
        ? Math.max(12, Number(((deltaKm * (activeVehicle.calibratedLPer100Km + 0.46)) / 100).toFixed(1)))
        : Math.max(12, Number(((deltaKm * Math.max(3.6, activeVehicle.calibratedLPer100Km - 0.52)) / 100).toFixed(1)));

    setSelectedSampleId(sample.id);
    setStationName(sample.title);
    setRawPrice(getSampleUnitPrice(sample, unitConfig));
    setLitres(String(sampleLitres));
    setOdometerKm(String(Math.round(baseOdo + deltaKm)));
    setDaysSpan(sample.daysSpan);
  };

  useEffect(() => {
    if (openComposerSignal > 0) {
      setComposerOpen(true);
      setMode('sample');
      const target =
        SAMPLE_RECEIPTS.find((s) => s.id === prefillSampleId) || SAMPLE_RECEIPTS[0];
      if (target) {
        const baseOdo = activeVehicle?.lastOdometerKm || 41820;
        const deltaKm = target.id === 'sample_costco' ? 495 : 460;
        const sampleLitres =
          target.id === 'sample_costco'
            ? Math.max(12, Number(((deltaKm * (activeVehicle.calibratedLPer100Km + 0.46)) / 100).toFixed(1)))
            : Math.max(12, Number(((deltaKm * Math.max(3.6, activeVehicle.calibratedLPer100Km - 0.52)) / 100).toFixed(1)));
        setSelectedSampleId(target.id);
        setStationName(target.title);
        setRawPrice(getSampleUnitPrice(target, unitConfig));
        setLitres(String(sampleLitres));
        setOdometerKm(String(Math.round(baseOdo + deltaKm)));
        setDaysSpan(target.daysSpan);
      }
      setStatusMessage('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openComposerSignal, prefillSampleId]);

  const parsedPrice = Number(rawPrice);
  const parsedLitres = Number(litres);
  const parsedOdo = Number(odometerKm);

  const normalizedPrice = useMemo(
    () =>
      normalizeOcrUnitPriceToPerLitre(
        parsedPrice,
        unitConfig.fuelVolumeUnit,
        unitConfig.currencyCode
      ),
    [parsedPrice, unitConfig.fuelVolumeUnit, unitConfig.currencyCode]
  );

  const calibrationPreview = useMemo(() => {
    if (!activeVehicle || !Number.isFinite(parsedOdo) || !Number.isFinite(parsedLitres)) {
      return null;
    }
    return calibrateFromFillUp(activeVehicle, parsedOdo, parsedLitres);
  }, [activeVehicle, parsedOdo, parsedLitres]);

  const reconciliationPreview = useMemo(() => {
    if (normalizedPrice.pricePerLitre <= 0) return null;
    const { startMs, endMs } = rollingLocalBounds(Date.now(), daysSpan);
    const draftReceipt = {
      stationName,
      normalizedStationBrand: normalizeStationBrand(stationName),
      pricePerLitreLocal: normalizedPrice.pricePerLitre,
      currencyCode: unitConfig.currencyCode,
    };
    return previewReceiptApplication(trips, draftReceipt, startMs, endMs, unitConfig);
  }, [normalizedPrice.pricePerLitre, daysSpan, stationName, trips, unitConfig]);

  const totalPaid =
    normalizedPrice.pricePerLitre > 0 && Number.isFinite(parsedLitres) && parsedLitres > 0
      ? normalizedPrice.pricePerLitre * parsedLitres
      : 0;

  const canSubmit = normalizedPrice.pricePerLitre > 0 && stationName.trim().length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    const { startMs, endMs } = rollingLocalBounds(Date.now(), daysSpan);
    const result = onSaveReceiptAndApply({
      stationName: stationName.trim(),
      pricePerLitreLocal: normalizedPrice.pricePerLitre,
      litres: Number.isFinite(parsedLitres) ? parsedLitres : 0,
      totalPaidLocal: totalPaid,
      odometerKm: Number.isFinite(parsedOdo) ? parsedOdo : 0,
      daysSpan,
      startMs,
      endMs,
      source: mode === 'sample' ? 'SAMPLE_OCR' : 'MANUAL',
    });
    setComposerOpen(false);
    setStatusMessage(result.message);
  };

  return (
    <div className="br-tab-scroll">
      <div className="br-tab-header">
        <h3 className="br-tab-title">Receipts &amp; Calibration</h3>
        <p className="br-tab-sub">
          Lock in the exact pump rate to update past trips and refine{' '}
          {getVehicleDisplayTitle(activeVehicle)}.
        </p>
      </div>

      {brandSuggestion && (
        <div className="br-inline-banner" role="status">
          <div className="br-suggestion-text">
            Logged <strong>{brandSuggestion.brand}</strong> {brandSuggestion.fillCount} times (
            {Math.round(brandSuggestion.share * 100)}%). Pin as preferred brand?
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

      {statusMessage && (
        <div className="br-success-banner" role="status">
          <CheckCircleOutlineIcon sx={{ fontSize: 16, flexShrink: 0 }} />
          <span>{statusMessage}</span>
        </div>
      )}

      {!composerOpen ? (
        <>
          <button
            type="button"
            className="br-primary-btn"
            onClick={() => {
              setComposerOpen(true);
              setStatusMessage('');
            }}
          >
            <CameraAltIcon sx={{ fontSize: 17 }} />
            <span>Scan or Add Gas Receipt</span>
          </button>
          <p className="br-muted-caption">
            Live camera OCR runs via Firebase AI in the Android app. In this web demo, try a sample
            receipt scan or enter numbers manually.
          </p>

          <div className="br-section-label">Saved Receipts</div>
          {receipts.length === 0 ? (
            <div className="br-empty-card">
              <div className="br-empty-title">No receipts yet</div>
              <p className="br-empty-body">
                Add a fill-up receipt to test cents-per-litre normalization and trip reconciliation.
              </p>
            </div>
          ) : (
            <div className="br-stack-list">
              {receipts.map((rec) => (
                <article key={rec.id} className="br-list-card">
                  <div className="br-list-card-top">
                    <div className="br-truncate">
                      <div className="br-item-title br-truncate">{rec.stationName}</div>
                      <div className="br-item-sub">
                        {formatShortDate(rec.createdAtEpochMs)} ·{' '}
                        {rec.source === 'SAMPLE_OCR' ? 'Sample scan' : 'Manual entry'}
                      </div>
                    </div>
                    <div className="br-cost-col br-tabular">
                      <div className="br-item-cost">
                        {formatRecordCurrency(rec.totalPaidLocal, rec.currencyCode)}
                        <span className="br-item-ccy"> {rec.currencyCode}</span>
                      </div>
                      <div className="br-item-sub br-text-emerald">
                        {formatFuelUnitPrice(
                          rec.pricePerLitreLocal,
                          {
                            ...unitConfig,
                            currencyCode: rec.currencyCode || unitConfig.currencyCode,
                            currencySymbol: getCurrencySymbol(rec.currencyCode || unitConfig.currencyCode),
                          },
                          false
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="br-item-meta-line br-tabular">
                    <span>{formatVolume(rec.litres || 0, unitConfig.fuelVolumeUnit)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Updated {rec.tripsUpdatedCount || 0}{' '}
                      {rec.tripsUpdatedCount === 1 ? 'trip' : 'trips'}
                    </span>
                    {rec.observedLPer100Km > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Obs. {rec.observedLPer100Km.toFixed(1)} L/100km</span>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <form className="br-composer-card" onSubmit={handleSubmit}>
          <div className="br-sheet-header">
            <h4 className="br-sheet-title">Add Fill-Up Receipt</h4>
            <button
              type="button"
              className="br-icon-btn"
              onClick={() => setComposerOpen(false)}
              aria-label="Cancel receipt entry"
            >
              <CloseIcon sx={{ fontSize: 17 }} />
            </button>
          </div>

          <div className="br-segmented-row" role="group" aria-label="Entry mode">
            <button
              type="button"
              className={`br-seg-btn ${mode === 'sample' ? 'is-active' : ''}`}
              onClick={() => setMode('sample')}
            >
              Sample Scan
            </button>
            <button
              type="button"
              className={`br-seg-btn ${mode === 'manual' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('manual');
                setSelectedSampleId(null);
              }}
            >
              Manual Entry
            </button>
          </div>

          {mode === 'sample' && (
            <div className="br-sample-grid">
              {SAMPLE_RECEIPTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className={`br-thermal-card ${selectedSampleId === sample.id ? 'is-selected' : ''}`}
                  onClick={() => applySampleReceipt(sample)}
                >
                  <div className="br-thermal-title">{sample.title}</div>
                  <div className="br-thermal-sub">{sample.location}</div>
                  <div className="br-thermal-line br-tabular">
                    <span>RATE</span>
                    <span>{sample.rawUnitPrice} c/L</span>
                  </div>
                  <div className="br-thermal-line br-tabular">
                    <span>TOTAL</span>
                    <span>{sample.totalPaid}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          <label className="br-field">
            <span className="br-field-label">Station name</span>
            <input
              type="text"
              className="br-input"
              value={stationName}
              onChange={(e) => setStationName(e.target.value)}
              placeholder="e.g. Costco Gas #538"
              required
            />
          </label>

          <div className="br-field-row">
            <label className="br-field">
              <span className="br-field-label">
                Pump price (c/{unitConfig.volumeShort} or {unitConfig.currencySymbol}/{unitConfig.volumeShort})
              </span>
              <input
                type="number"
                step="0.001"
                className="br-input br-tabular"
                value={rawPrice}
                onChange={(e) => setRawPrice(e.target.value)}
                placeholder={unitConfig.fuelVolumeUnit === 'LITRE' ? '146.9' : '345.9'}
                required
              />
            </label>
            <label className="br-field">
              <span className="br-field-label">Volume pumped (L)</span>
              <input
                type="number"
                step="0.1"
                className="br-input br-tabular"
                value={litres}
                onChange={(e) => setLitres(e.target.value)}
                placeholder="38.4"
              />
            </label>
          </div>

          {normalizedPrice.pricePerLitre > 0 && (
            <div className="br-normalize-note br-tabular">
              Normalized rate:{' '}
              <strong>{formatFuelUnitPrice(normalizedPrice.pricePerLitre, unitConfig)}</strong>
              {normalizedPrice.wasConvertedFromCents && ' (converted from cents)'}
            </div>
          )}

          <label className="br-field">
            <span className="br-field-label">
              Odometer (km) · last: {Math.round(activeVehicle.lastOdometerKm || 0).toLocaleString()} km
            </span>
            <input
              type="number"
              step="1"
              className="br-input br-tabular"
              value={odometerKm}
              onChange={(e) => setOdometerKm(e.target.value)}
              placeholder={String(Math.round((activeVehicle.lastOdometerKm || 41820) + 450))}
            />
          </label>

          <div className="br-field">
            <span className="br-field-label">Apply rate to trips from</span>
            <div className="br-segmented-row">
              {SPAN_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  className={`br-seg-btn ${daysSpan === opt.days ? 'is-active' : ''}`}
                  onClick={() => setDaysSpan(opt.days)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {reconciliationPreview && (
            <div className="br-preview-box br-tabular">
              <div className="br-preview-row">
                <span>Matching trips ({reconciliationPreview.matchingTrips.length})</span>
                <span
                  className={
                    reconciliationPreview.costDelta <= 0 ? 'br-text-emerald' : 'br-text-amber'
                  }
                >
                  {formatCurrency(reconciliationPreview.previousTotalCost, unitConfig)} →{' '}
                  {formatCurrency(reconciliationPreview.updatedTotalCost, unitConfig)} (
                  {formatSignedCurrency(reconciliationPreview.costDelta, unitConfig)})
                </span>
              </div>
              {calibrationPreview && calibrationPreview.didCalibrate && (
                <div className="br-preview-row">
                  <span>EMA calibration (+{Math.round(calibrationPreview.deltaKm)} km)</span>
                  <span className="br-text-emerald">
                    {formatEfficiency(activeVehicle.calibratedLPer100Km, unitConfig.efficiencyUnit)} →{' '}
                    {formatEfficiency(
                      calibrationPreview.updatedCalibratedLPer100Km,
                      unitConfig.efficiencyUnit
                    )}
                  </span>
                </div>
              )}
              {calibrationPreview && !calibrationPreview.didCalibrate && parsedOdo > 0 && (
                <div className="br-preview-row br-muted-text">
                  <span>Odometer delta under 25 km — calibration skipped.</span>
                </div>
              )}
            </div>
          )}

          <button type="submit" className="br-primary-btn" disabled={!canSubmit}>
            Save Receipt &amp; Update Trips
          </button>
        </form>
      )}
    </div>
  );
}

export default ReceiptsTab;
