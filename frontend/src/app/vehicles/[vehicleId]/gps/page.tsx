'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { io } from 'socket.io-client';

// Importar el mapa dinámicamente para evitar problemas de SSR
const GpsMap = dynamic(() => import('@/components/GpsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] bg-white/5 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-2">🗺️</div>
        <p className="text-blue-200">Cargando mapa...</p>
      </div>
    </div>
  ),
});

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

  const [step, setStep] = useState<'request' | 'validate' | 'result'>('request');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [gpsData, setGpsData] = useState<GpsPoint[]>([]);
  const [livePosition, setLivePosition] = useState<[number, number] | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // 1. Validar sesión al montar el componente
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

   // Conexión a WebSockets para tiempo real
  useEffect(() => {
    if (step !== 'result') return;

    const socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000');

    // Unirse a la sala de este vehículo específico
    socket.emit('join-vehicle', vehicleId);

    // Escuchar actualizaciones en tiempo real
    socket.on('location-update', (data: { lat: number; lng: number; speed: number }) => {
      setIsLive(true);
      setLivePosition([data.lat, data.lng]);
      
      // Opcional: Agregar el punto nuevo al historial visual
      setGpsData((prev) => [
        ...prev,
        { lat: data.lat, lng: data.lng, speed: data.speed, timestamp: new Date().toISOString() }
      ]);
    });

    return () => {
      socket.off('location-update');
      socket.disconnect();
    };
  }, [step, vehicleId]);

  const handleRequestOtp = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/gps/${vehicleId}/request-otp`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      // 2. Validar respuesta de autenticación
      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al solicitar el código');
      }

      setSuccess('Código OTP enviado. Revisa la consola del servidor (o tu correo).');
      setStep('validate');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/gps/${vehicleId}/download`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: otpCode }),
      });

      // 3. Validar respuesta de autenticación
      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Código inválido');
      }

      setGpsData(data.data);
      setStep('result');
      setSuccess('¡Código validado! Historial GPS descargado.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-blue-300 hover:text-white flex items-center gap-2 mb-4 transition"
        >
          ← Volver al Dashboard
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Consultar Ubicación GPS</h1>
            <p className="text-blue-200">Sistema de seguridad con validación OTP</p>
          </div>
          {isLive && (
            <div className="flex items-center gap-2 bg-green-500/20 border border-green-500/50 rounded-lg px-4 py-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="text-green-400 font-semibold text-sm">EN VIVO</span>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm">
            {success}
          </div>
        )}

        {/* PASO 1: Solicitar OTP */}
        {step === 'request' && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 text-center">
            <div className="text-6xl mb-4">🔐</div>
            <h2 className="text-2xl font-bold text-white mb-4">Solicitar Código de Seguridad</h2>
            <p className="text-blue-200 mb-6">
              Para proteger tu privacidad, necesitamos enviar un código de 6 dígitos a tu correo electrónico.
              Este código expira en 10 minutos y solo puede usarse una vez.
            </p>
            <button
              onClick={handleRequestOtp}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition shadow-lg"
            >
              {loading ? 'Enviando código...' : 'Enviar Código OTP'}
            </button>
          </div>
        )}

        {/* PASO 2: Validar OTP */}
        {step === 'validate' && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
            <div className="text-6xl mb-4 text-center">📱</div>
            <h2 className="text-2xl font-bold text-white mb-4 text-center">Ingresa el Código OTP</h2>
            <p className="text-blue-200 mb-6 text-center">
              Revisa la consola del servidor (en desarrollo) o tu correo electrónico
            </p>
            <form onSubmit={handleValidateOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">Código de 6 dígitos</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white text-center text-2xl tracking-widest placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="000000"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('request')}
                  className="flex-1 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition"
                >
                  Reenviar Código
                </button>
                <button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 text-white font-semibold rounded-lg transition shadow-lg"
                >
                  {loading ? 'Validando...' : 'Validar y Descargar'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PASO 3: Mostrar mapa y resultados */}
        {step === 'result' && (
          <div className="space-y-6">
            {/* Mapa principal */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  🗺️ Mapa de Ubicación
                </h2>
                {livePosition && (
                  <div className="text-sm text-blue-200">
                    📍 {livePosition[0].toFixed(5)}, {livePosition[1].toFixed(5)}
                  </div>
                )}
              </div>
              <GpsMap points={gpsData} livePosition={livePosition} />
            </div>

            {/* Lista de puntos */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
              <h2 className="text-xl font-bold text-white mb-4">📋 Historial de Puntos ({gpsData.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {gpsData.map((point, index) => (
                  <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/10 hover:border-blue-400/50 transition">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-semibold">Punto {index + 1}</p>
                        <p className="text-blue-200 text-sm">
                           {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-purple-400 font-bold">{point.speed} km/h</p>
                        <p className="text-gray-400 text-xs">
                          {new Date(point.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => router.push('/dashboard')}
              className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition shadow-lg"
            >
              Volver al Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}