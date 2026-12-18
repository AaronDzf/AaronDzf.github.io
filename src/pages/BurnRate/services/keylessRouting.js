import { clamp } from '../engine/burnRateModels';
import { getPresetRoutesForPair } from '../data/presetRoutes';

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';
const PHOTON_BASE = 'https://photon.komoot.io/api';

function estimateHighwayFraction(routeJson) {
  const totalDist = Math.max(1, Number(routeJson.distance) || 1);
  let hwyMeters = 0;
  const summaries = [];

  (routeJson.legs || []).forEach((leg) => {
    if (leg.summary) {
      leg.summary.split(',').forEach((part) => {
        const clean = part.trim();
        if (clean && !summaries.includes(clean)) summaries.push(clean);
      });
    }
    (leg.steps || []).forEach((step) => {
      const sd = Number(step.distance) || 0;
      const st = Number(step.duration) || 0;
      const speedKmh = st > 1 ? (sd / st) * 3.6 : 0;
      const name = String(step.name || '').toLowerCase();
      const ref = String(step.ref || '');
      const isHwy =
        speedKmh >= 68 ||
        /(expressway|highway|freeway|parkway|motorway|gardiner|don valley|turnpike|interstate)/.test(name) ||
        /\b(400|401|403|404|407|409|410|427|QEW|I-\d+|US-\d+)\b/.test(ref);
      if (isHwy) hwyMeters += sd;
    });
  });

  const label = summaries.length > 0 ? `Via ${summaries.slice(0, 2).join(', ')}` : 'OSRM Route';
  return { label, highwayFraction: clamp(hwyMeters / totalDist, 0, 1) };
}

function downsampleCoords(geojsonCoords, maxPoints = 90) {
  if (!Array.isArray(geojsonCoords) || geojsonCoords.length === 0) return [];
  const step = Math.max(1, Math.floor(geojsonCoords.length / maxPoints));
  const out = [];
  for (let i = 0; i < geojsonCoords.length; i += step) {
    out.push([geojsonCoords[i][1], geojsonCoords[i][0]]);
  }
  const last = geojsonCoords[geojsonCoords.length - 1];
  const lastPair = [last[1], last[0]];
  if (
    out.length === 0 ||
    out[out.length - 1][0] !== lastPair[0] ||
    out[out.length - 1][1] !== lastPair[1]
  ) {
    out.push(lastPair);
  }
  return out;
}

async function runOsrmFetch(origin, destination, excludes, signal) {
  const coords = `${origin.lon.toFixed(6)},${origin.lat.toFixed(6)};${destination.lon.toFixed(6)},${destination.lat.toFixed(6)}`;
  const excludeParam = excludes.length > 0 ? `&exclude=${excludes.join(',')}` : '';
  const url = `${OSRM_BASE}/${coords}?alternatives=true&overview=simplified&geometries=geojson&steps=true${excludeParam}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`OSRM HTTP ${response.status}`);
  }
  const data = await response.json();
  if (data.code !== 'Ok' || !Array.isArray(data.routes) || data.routes.length === 0) {
    throw new Error('No drivable route found');
  }
  return data.routes.slice(0, 2).map((route, idx) => {
    const { label, highwayFraction } = estimateHighwayFraction(route);
    return {
      routeId: `osrm_${idx}_${Math.round(route.distance)}`,
      label: label || `Route ${idx + 1}`,
      distanceMeters: Math.round(route.distance),
      durationSeconds: Math.round(route.duration),
      trafficDelaySeconds: 0,
      highwayFraction,
      points: downsampleCoords(route.geometry?.coordinates || []),
      providerTag: 'OSRM',
    };
  });
}

function sortByRoadPreferences(routes, roadPreferences) {
  if (!roadPreferences?.avoidHighways) return routes;
  return [...routes].sort((a, b) => (a.highwayFraction ?? 0) - (b.highwayFraction ?? 0));
}

export async function fetchKeylessRoutes({
  origin,
  destination,
  presetId,
  roadPreferences,
}) {
  // Check preset routes first so preset clicks are instant and guaranteed to show Route A vs Route B
  const presetRoutes = getPresetRoutesForPair(presetId, origin, destination);
  if (presetRoutes && presetRoutes.length >= 2) {
    return {
      routes: sortByRoadPreferences(presetRoutes, roadPreferences),
      source: 'preset-osrm',
      note: 'Captured from OSRM · Keyless OSM',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5500);
  try {
    const excludes = [];
    if (roadPreferences?.avoidTolls) excludes.push('toll');
    if (roadPreferences?.avoidHighways) excludes.push('motorway');
    if (roadPreferences?.avoidFerries) excludes.push('ferry');

    let routes;
    if (excludes.length > 0) {
      try {
        routes = await runOsrmFetch(origin, destination, excludes, controller.signal);
      } catch {
        // Matches OsrmRouteProvider.kt: public OSRM retries standard route if exclude fails
        routes = await runOsrmFetch(origin, destination, [], controller.signal);
      }
    } else {
      routes = await runOsrmFetch(origin, destination, [], controller.signal);
    }

    return {
      routes: sortByRoadPreferences(routes, roadPreferences),
      source: 'live-osrm',
      note: 'Live route · Keyless OSRM & OSM',
    };
  } catch {
    // Graceful fallback if offline or OSRM rate-limited
    if (presetRoutes && presetRoutes.length > 0) {
      return {
        routes: sortByRoadPreferences(presetRoutes, roadPreferences),
        source: 'preset-fallback',
        note: 'Cached preset · OSRM unavailable',
      };
    }
    return {
      routes: [],
      source: 'error',
      note: 'Routing unavailable — pick a preset trip below.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function searchKeylessPlaces(query, biasCenter, signal) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2) return [];
  const url = `${PHOTON_BASE}/?q=${encodeURIComponent(trimmed)}&lat=${biasCenter.lat.toFixed(4)}&lon=${biasCenter.lon.toFixed(4)}&limit=5`;
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) return [];
    const data = await response.json();
    const features = Array.isArray(data.features) ? data.features : [];
    return features
      .map((feature, index) => {
        const coords = feature.geometry?.coordinates;
        if (!Array.isArray(coords) || coords.length < 2) return null;
        const props = feature.properties || {};
        const name =
          props.name ||
          [props.housenumber, props.street].filter(Boolean).join(' ') ||
          trimmed;
        const subtitle = [
          props.street && props.street !== name ? props.street : null,
          props.city || props.county,
          props.state,
          props.country,
        ]
          .filter(Boolean)
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .join(', ');
        return {
          id: `photon_${index}_${coords[1]}_${coords[0]}`,
          title: name,
          subtitle,
          lat: Number(coords[1]),
          lon: Number(coords[0]),
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}
