'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix para el icono de Leaflet en Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Icono personalizado para el vehículo (más grande y llamativo)
const carIcon = new L.DivIcon({
  className: 'custom-car-icon',
  html: `<div style="
    background: #3b82f6;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  ">🚗</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// Componente para centrar el mapa en la última posición
function MapCenterer({ position }: { position: [number, number] | null }) {
  const map = useMap();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (position) {
      if (isFirstRender.current) {
        map.setView(position, 15);
        isFirstRender.current = false;
      } else {
        map.flyTo(position, 16, { duration: 1.5 });
      }
    }
  }, [position, map]);

  return null;
}

interface GpsPoint {
  lat: number;
  lng: number;
  speed: number;
  timestamp: string;
}

interface GpsMapProps {
  points: GpsPoint[];
  livePosition?: [number, number] | null;
}

export default function GpsMap({ points, livePosition }: GpsMapProps) {
  const center: [number, number] = points.length > 0 
    ? [points[points.length - 1].lat, points[points.length - 1].lng]
    : [10.4806, -66.9036]; // Caracas por defecto

  const pathPositions: [number, number][] = points.map(p => [p.lat, p.lng]);
  if (livePosition) {
    pathPositions.push(livePosition);
  }

  return (
    <div className="rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl" style={{ height: '500px' }}>
      <MapContainer
        center={center}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Línea de ruta recorrida */}
        {pathPositions.length > 1 && (
          <Polyline
            positions={pathPositions}
            pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.8, dashArray: '10, 10' }}
          />
        )}

        {/* Marcadores de puntos históricos */}
        {points.map((point, index) => (
          <Marker
            key={index}
            position={[point.lat, point.lng]}
          >
            <Popup>
              <div style={{ minWidth: '150px' }}>
                <strong>Punto {index + 1}</strong><br />
                📍 {point.lat.toFixed(4)}, {point.lng.toFixed(4)}<br />
                ⚡ {point.speed} km/h<br />
                 {new Date(point.timestamp).toLocaleTimeString()}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Marcador de posición en tiempo real (más grande y destacado) */}
        {livePosition && (
          <Marker position={livePosition} icon={carIcon}>
            <Popup>
              <div style={{ minWidth: '150px' }}>
                <strong>🚗 Posición Actual</strong><br />
                <em>En tiempo real</em>
              </div>
            </Popup>
          </Marker>
        )}

        <MapCenterer position={livePosition || center} />
      </MapContainer>
    </div>
  );
}