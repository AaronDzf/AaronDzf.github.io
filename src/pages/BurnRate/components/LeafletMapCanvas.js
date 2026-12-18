import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import cockpitHero from '../../../Assets/images/burnrate/cockpit-hero.jpg';

const ORIGIN_ICON = L.divIcon({
  className: 'br-leaflet-pin-wrap',
  html: '<span class="br-map-pin br-map-pin-origin"></span>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const DEST_ICON = L.divIcon({
  className: 'br-leaflet-pin-wrap',
  html: '<span class="br-map-pin br-map-pin-dest"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const VEHICLE_MOVING_ICON = L.divIcon({
  className: 'br-leaflet-pin-wrap',
  html: '<span class="br-map-vehicle br-map-vehicle-moving"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const VEHICLE_IDLE_ICON = L.divIcon({
  className: 'br-leaflet-pin-wrap',
  html: '<span class="br-map-vehicle br-map-vehicle-idle"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const STATION_ICON = L.divIcon({
  className: 'br-leaflet-pin-wrap',
  html: '<span class="br-map-station"></span>',
  iconSize: [10, 10],
  iconAnchor: [5, 5],
});

function LeafletMapCanvas({
  routes,
  selectedRouteId,
  origin,
  destination,
  onSelectRoute,
  driveState,
  replayTrip,
  stations,
  showStations,
  recenterSignal,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const routeLayerRef = useRef(null);
  const markerLayerRef = useRef(null);
  const vehicleMarkerRef = useRef(null);
  const stationLayerRef = useRef(null);
  const fitKeyRef = useRef('');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [43.6532, -79.42],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 19,
      crossOrigin: true,
    }).addTo(map);

    routeLayerRef.current = L.layerGroup().addTo(map);
    stationLayerRef.current = L.layerGroup().addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const timer = setTimeout(() => {
      if (mapRef.current) mapRef.current.invalidateSize();
    }, 180);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (mapRef.current) mapRef.current.invalidateSize();
      });
      observer.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timer);
      if (observer) observer.disconnect();
      map.remove();
      mapRef.current = null;
      vehicleMarkerRef.current = null;
    };
  }, []);

  // Draw routes / replay polyline & origin/destination markers
  useEffect(() => {
    const map = mapRef.current;
    const routeLayer = routeLayerRef.current;
    const markerLayer = markerLayerRef.current;
    if (!map || !routeLayer || !markerLayer) return;

    routeLayer.clearLayers();
    markerLayer.clearLayers();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (replayTrip && Array.isArray(replayTrip.points) && replayTrip.points.length >= 2) {
      L.polyline(replayTrip.points, {
        color: '#3B82F6',
        weight: 8,
        opacity: 0.24,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayer);
      const line = L.polyline(replayTrip.points, {
        color: '#60A5FA',
        weight: 4,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayer);

      L.marker(replayTrip.points[0], { icon: ORIGIN_ICON, interactive: false }).addTo(markerLayer);
      L.marker(replayTrip.points[replayTrip.points.length - 1], {
        icon: DEST_ICON,
        interactive: false,
      }).addTo(markerLayer);

      const nextKey = `replay_${replayTrip.id}_${recenterSignal}`;
      if (fitKeyRef.current !== nextKey) {
        fitKeyRef.current = nextKey;
        map.fitBounds(line.getBounds(), {
          paddingTopLeft: [28, 72],
          paddingBottomRight: [28, 195],
          animate: !prefersReduced,
          maxZoom: 14,
        });
      }
      return;
    }

    const activeBounds = L.latLngBounds([]);

    // Draw inactive routes underneath first
    const ordered = [...(routes || [])].sort((a, b) => {
      if (a.routeId === selectedRouteId) return 1;
      if (b.routeId === selectedRouteId) return -1;
      return 0;
    });

    ordered.forEach((route) => {
      if (!Array.isArray(route.points) || route.points.length < 2) return;
      const isSelected = route.routeId === selectedRouteId;
      const isActiveDrive = Boolean(driveState?.isActive);
      if (isActiveDrive && !isSelected) return;

      const strokeColor = isSelected
        ? route.isCheapest
          ? '#10B981'
          : '#3B82F6'
        : '#64748B';

      if (isSelected) {
        L.polyline(route.points, {
          color: strokeColor,
          weight: 9,
          opacity: 0.22,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(routeLayer);
      }

      const polyline = L.polyline(route.points, {
        color: strokeColor,
        weight: isSelected ? 4.5 : 3.5,
        opacity: isSelected ? 0.96 : 0.62,
        dashArray: isSelected ? undefined : '6 7',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayer);

      if (!isActiveDrive && onSelectRoute) {
        polyline.on('click', () => onSelectRoute(route.routeId));
      }

      activeBounds.extend(polyline.getBounds());
    });

    if (origin) {
      L.marker([origin.lat, origin.lon], { icon: ORIGIN_ICON, interactive: false }).addTo(markerLayer);
      activeBounds.extend([origin.lat, origin.lon]);
    }
    if (destination) {
      L.marker([destination.lat, destination.lon], { icon: DEST_ICON, interactive: false }).addTo(
        markerLayer
      );
      activeBounds.extend([destination.lat, destination.lon]);
    }

    if (activeBounds.isValid() && !driveState?.isActive) {
      const routeIds = (routes || []).map((r) => r.routeId).join(',');
      const nextKey = `routes_${routeIds}_${origin?.lat}_${destination?.lat}_${recenterSignal}`;
      if (fitKeyRef.current !== nextKey) {
        fitKeyRef.current = nextKey;
        map.fitBounds(activeBounds, {
          paddingTopLeft: [26, 138],
          paddingBottomRight: [26, 268],
          animate: !prefersReduced,
          maxZoom: 13.5,
        });
      }
    }
  }, [
    routes,
    selectedRouteId,
    origin,
    destination,
    onSelectRoute,
    driveState?.isActive,
    replayTrip,
    recenterSignal,
  ]);

  // Draw optional nearby benchmark station dots
  useEffect(() => {
    const layer = stationLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showStations || !Array.isArray(stations)) return;
    stations.forEach((st) => {
      if (!st.point) return;
      L.marker([st.point.lat, st.point.lon], {
        icon: STATION_ICON,
        interactive: false,
      }).addTo(layer);
    });
  }, [stations, showStations]);

  // Update moving vehicle marker smoothly during active simulated drive
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!driveState?.isActive || !driveState.position) {
      if (vehicleMarkerRef.current) {
        vehicleMarkerRef.current.remove();
        vehicleMarkerRef.current = null;
      }
      return;
    }

    const icon = driveState.isIdling ? VEHICLE_IDLE_ICON : VEHICLE_MOVING_ICON;
    if (!vehicleMarkerRef.current) {
      vehicleMarkerRef.current = L.marker(driveState.position, {
        icon,
        zIndexOffset: 500,
        interactive: false,
      }).addTo(map);
      map.setView(driveState.position, 13, { animate: false });
    } else {
      vehicleMarkerRef.current.setLatLng(driveState.position);
      vehicleMarkerRef.current.setIcon(icon);
      map.panTo(driveState.position, { animate: true, duration: 0.25, noMoveStart: true });
    }
  }, [driveState?.isActive, driveState?.position, driveState?.isIdling]);

  return (
    <div className="br-map-shell">
      <img
        src={cockpitHero}
        alt=""
        aria-hidden="true"
        className="br-map-fallback-img"
        referrerPolicy="no-referrer"
      />
      <div className="br-map-leaflet" ref={containerRef} aria-label="Interactive route map" />
    </div>
  );
}

export default LeafletMapCanvas;
