'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import 'leaflet/dist/leaflet.css';

interface GpsPoint {
  lat: number;
  lng: number;
  speed: number;
  timestamp: string;
}

export default function VehicleGpsPage() {
  const router = useRouter();
  const params = useParams();
  const vehicleId = params.vehicleId as string;

  const [step, setStep] = useState<'otp' | 'result'>('otp');
  const [code, setCode] = useState('');
  const [gpsData, setGpsData] = useState<GpsPoint[]>([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }
    requestOtp();
  }, [isClient, router, vehicleId]);

  // ✅ FUNCIÓN CORREGIDA
  const requestOtp = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/gps/${vehicleId}/request-otp`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al solicitar OTP');
      }

      if (data.emailSent) {
        setSuccess('✅ Código OTP enviado a tu correo electrónico. Revisa tu bandeja de entrada.');
      } else {
        setSuccess('⚠️ OTP generado pero no se pudo enviar el email. Revisa la consola del backend.');
      }
    } catch (err: any) {
      setError(err.message || 'Error al solicitar OTP');
    }
  };

  const handleValidateOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/gps/${vehicleId}/download`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code }),
        }
      );

      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Código inválido');
      }

      if (data.data && data.data.length > 0) {
        setGpsData(data.data);
        setSuccess(`¡Código validado! ${data.data.length} puntos GPS cargados.`);
      } else {
        setGpsData([]);
        setSuccess('¡Código validado! Sin datos GPS aún. Esperando transmisión...');
      }

      setStep('result');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (step !== 'result' || !isClient) return;

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000');
    socketRef.current = newSocket;
    newSocket.emit('join-vehicle', vehicleId);

    newSocket.on('location-update', (data: GpsPoint) => {
      setIsLive(true);
      setGpsData((prev) => [...prev.slice(-49), data]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [step, vehicleId, isClient]);

  useEffect(() => {
    if (step !== 'result' || !mapRef.current || !isClient) return;

    import('leaflet').then((LModule) => {
      const L = LModule.default;

      if (!leafletMapRef.current) {
        const map = L.map(mapRef.current).setView([10.4806, -66.9036], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap',
          maxZoom: 19,
        }).addTo(map);
        leafletMapRef.current = map;
      }

      const map = leafletMapRef.current;

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (polylineRef.current) {
        polylineRef.current.remove();
        polylineRef.current = null;
      }

      if (gpsData.length === 0) return;

      const routeCoords = gpsData.map((p) => [p.lat, p.lng]);
      polylineRef.current = L.polyline(routeCoords, {
        color: '#3b82f6',
        weight: 4,
        opacity: 0.8,
        dashArray: '8, 8',
      }).addTo(map);

      const historyIcon = L.divIcon({
        className: 'custom-history-icon',
        html: `<div style="
          width: 14px;
          height: 14px;
          background: rgba(59, 130, 246, 0.7);
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const currentIcon = L.divIcon({
        className: 'custom-current-icon',
        html: `
          <div style="position: relative;">
            <div style="
              width: 24px;
              height: 24px;
              background: #22c55e;
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
              animation: pulse 2s infinite;
            "></div>
            <div style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              color: white;
              font-size: 12px;
              font-weight: bold;
            ">🚗</div>
          </div>
          <style>
            @keyframes pulse {
              0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
              70% { box-shadow: 0 0 0 15px rgba(34, 197, 94, 0); }
              100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
            }
          </style>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      gpsData.slice(0, -1).forEach((point, idx) => {
        const marker = L.marker([point.lat, point.lng], { icon: historyIcon }).addTo(map);
        marker.bindPopup(`
          <div style="font-family: sans-serif;">
            <strong>Punto ${idx + 1}</strong><br/>
            📍 ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}<br/>
            ⚡ ${point.speed} km/h<br/>
            🕐 ${new Date(point.timestamp).toLocaleTimeString()}
          </div>
        `);
        markersRef.current.push(marker);
      });

      const lastPoint = gpsData[gpsData.length - 1];
      const currentMarker = L.marker([lastPoint.lat, lastPoint.lng], {
        icon: currentIcon,
        zIndexOffset: 1000,
      }).addTo(map);
      currentMarker.bindPopup(`
        <div style="font-family: sans-serif;">
          <strong>🚗 POSICIÓN ACTUAL</strong><br/>
          📍 ${lastPoint.lat.toFixed(5)}, ${lastPoint.lng.toFixed(5)}<br/>
          ⚡ ${lastPoint.speed} km/h<br/>
          🕐 ${new Date(lastPoint.timestamp).toLocaleTimeString()}
        </div>
      `);
      markersRef.current.push(currentMarker);

      if (routeCoords.length > 1) {
        const bounds = L.latLngBounds(routeCoords);
        map.fitBounds(bounds, { padding: [50, 50] });
      } else {
        map.setView([lastPoint.lat, lastPoint.lng], 16);
      }
    });
  }, [step, gpsData, isClient]);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <p className="text-blue-200">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push('/dashboard')}
          className="text-blue-300 hover:text-white mb-4 transition"
        >
          ← Volver al Dashboard
        </button>

        <h1 className="text-3xl font-bold text-white mb-2">Consultar Ubicación GPS</h1>
        <p className="text-blue-200 mb-6">Sistema de seguridad con validación OTP</p>

        {success && (
          <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {step === 'otp' ? (
          <form
            onSubmit={handleValidateOtp}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-md mx-auto"
          >
            <label className="block text-sm font-medium text-blue-100 mb-2">
              Ingresa el código OTP:
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              maxLength={6}
              className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white text-center text-2xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition"
            >
              {loading ? 'Validando...' : 'Validar Código'}
            </button>
          </form>
        ) : (
          <>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">🗺️ Mapa de Ubicación</h2>
                {isLive && (
                  <span className="flex items-center gap-2 text-green-400 text-sm font-semibold">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    EN VIVO
                  </span>
                )}
              </div>
              <div
                ref={mapRef}
                className="w-full h-96 rounded-lg overflow-hidden border border-white/20"
              />
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-blue-200">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                  Puntos históricos
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  Posición actual
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-0.5 bg-blue-500"></div>
                  Ruta recorrida
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-bold text-white mb-4">
                📋 Historial de Puntos ({gpsData.length})
              </h2>

              {gpsData.length === 0 ? (
                <div className="text-center py-8 text-blue-200">
                  <p>⏳ Sin datos GPS disponibles</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {gpsData.map((point, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg p-4 border ${
                        idx === gpsData.length - 1
                          ? 'bg-green-500/20 border-green-500/50'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <p className="font-semibold text-white">
                        {idx === gpsData.length - 1 ? '🚗 ACTUAL' : `Punto ${idx + 1}`}
                      </p>
                      <p className="text-sm text-gray-300">
                        {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
                      </p>
                      <div className="flex justify-between mt-2">
                        <span className="text-purple-400 text-sm">{point.speed} km/h</span>
                        <span className="text-gray-400 text-xs">
                          {new Date(point.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => router.push('/dashboard')}
              className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
            >
              Volver al Dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}