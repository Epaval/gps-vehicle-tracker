'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate: string;
  simNumber?: string | null; // ⚠️ AGREGADO
  photos: Array<{ type: string; fileUrl: string }>;
  insurance?: {
    expirationDate: string;
    isActive: boolean;
  } | null;
}

interface GpsPosition {
  lat: number;
  lng: number;
  speed?: number;
  timestamp?: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<{ firstName?: string } | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [gpsPositions, setGpsPositions] = useState<Record<string, GpsPosition>>({});

  // ✅ Cargar posiciones GPS (definida ANTES de usarse)
  const loadGpsPositions = useCallback(async () => {
    if (vehicles.length === 0) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const positions: Record<string, GpsPosition> = {};

    // Cargar en paralelo para mejor rendimiento
    const promises = vehicles.map(async (vehicle) => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/gps/${vehicle.id}/latest`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res.ok) {
          const data = await res.json();
          if (data && data.lat && data.lng) {
            positions[vehicle.id] = {
              lat: data.lat,
              lng: data.lng,
              speed: data.speed,
              timestamp: data.timestamp,
            };
          }
        }
      } catch (error) {
        // Silencioso: el endpoint puede no existir aún
        console.warn(`GPS no disponible para ${vehicle.id}`);
      }
    });

    await Promise.all(promises);
    setGpsPositions(positions);
  }, [vehicles]);

  // ✅ Cargar vehículos
  const loadVehicles = useCallback(async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/my-vehicles`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setVehicles(data);
      }
    } catch (error) {
      console.error('Error cargando vehículos:', error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  // ✅ Efecto principal de inicialización
  useEffect(() => {
    setIsClient(true);

    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error leyendo usuario:', error);
    }

    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    loadVehicles();
  }, [loadVehicles, router]);

  // ✅ Efecto para cargar GPS cuando cambian los vehículos
  useEffect(() => {
    if (vehicles.length > 0) {
      loadGpsPositions();
    }
  }, [vehicles, loadGpsPositions]);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  const getInsuranceStatus = (vehicle: Vehicle) => {
    if (!vehicle.insurance) {
      return { text: 'Sin Seguro', color: 'text-red-400', bg: 'bg-red-500/20' };
    }

    const expirationDate = new Date(vehicle.insurance.expirationDate);
    const isExpired = new Date() > expirationDate;

    if (isExpired) {
      return {
        text: `Vencido (${expirationDate.toLocaleDateString()})`,
        color: 'text-red-400',
        bg: 'bg-red-500/20',
      };
    }

    return {
      text: `Activo (${expirationDate.toLocaleDateString()})`,
      color: 'text-green-400',
      bg: 'bg-green-500/20',
    };
  };

  const formatSimNumber = (sim?: string | null) => {
    if (!sim) return null;
    return sim.replace(/(\d{4})(\d{3})(\d{4})/, '$1-$2-$3');
  };

  if (!isClient) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">¡Bienvenido al Dashboard!</h1>
            <p className="text-xl text-blue-200">
              Hola,{' '}
              <span className="font-semibold text-white">
                {user?.firstName || 'Usuario'}
              </span>
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Botón de acción principal */}
        <button
          onClick={() => router.push('/vehicles/new')}
          className="mb-8 w-full md:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl font-semibold text-lg transition shadow-lg flex items-center justify-center gap-2"
        >
          <span className="text-2xl">+</span> Registrar Nuevo Vehículo
        </button>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold mb-2">Vehículos</h3>
            <p className="text-3xl font-bold text-blue-400">{vehicles.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold mb-2">Seguros Activos</h3>
            <p className="text-3xl font-bold text-green-400">
              {vehicles.filter(
                (v) => v.insurance && new Date(v.insurance.expirationDate) > new Date()
              ).length}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold mb-2">En Línea (GPS)</h3>
            <p className="text-3xl font-bold text-purple-400">
              {Object.keys(gpsPositions).length}
            </p>
          </div>
        </div>

        {/* Lista de Vehículos */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-6">Mis Vehículos</h2>

          {loading ? (
            <div className="text-center py-12 text-blue-200">Cargando vehículos...</div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-12 bg-white/5 rounded-xl border border-white/10">
              <p className="text-blue-200 mb-4">No tienes vehículos registrados</p>
              <button
                onClick={() => router.push('/vehicles/new')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
              >
                Registrar mi primer vehículo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((vehicle) => {
                const insuranceStatus = getInsuranceStatus(vehicle);
                const firstPhoto = vehicle.photos?.[0]?.fileUrl || null;
                const gpsPos = gpsPositions[vehicle.id];
                const simFormatted = formatSimNumber(vehicle.simNumber);

                return (
                  <div
                    key={vehicle.id}
                    className="bg-white/10 backdrop-blur rounded-xl border border-white/20 overflow-hidden hover:shadow-2xl transition"
                  >
                    {/* Foto principal */}
                    <div className="h-48 bg-slate-800 flex items-center justify-center overflow-hidden relative">
                      {firstPhoto ? (
                        <Image
                          src={`${process.env.NEXT_PUBLIC_API_URL}${firstPhoto}`}
                          alt={`${vehicle.brand} ${vehicle.model}`}
                          fill
                          className="object-cover"
                          unoptimized
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <span className="text-6xl text-blue-300">🚗</span>
                      )}
                      {/* Indicador GPS en vivo */}
                      {gpsPos && (
                        <div className="absolute top-2 right-2 bg-green-500/90 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                          EN VIVO
                        </div>
                      )}
                    </div>

                    {/* Información */}
                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">
                          {vehicle.brand} {vehicle.model}
                        </h3>
                        <p className="text-blue-200">
                          {vehicle.year} - {vehicle.color}
                        </p>
                        <p className="text-sm text-gray-300">
                          Placa:{' '}
                          <span className="font-mono font-semibold">{vehicle.plate}</span>
                        </p>
                        {simFormatted && (
                          <p className="text-xs text-blue-300 mt-1">
                            📡 SIM: {simFormatted}
                          </p>
                        )}
                      </div>

                      {/* Estado GPS */}
                      {gpsPos ? (
                        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                          <p className="text-xs text-green-300 mb-1">📍 Última ubicación</p>
                          <p className="text-sm text-white font-mono">
                            {gpsPos.lat.toFixed(5)}, {gpsPos.lng.toFixed(5)}
                          </p>
                          {gpsPos.speed !== undefined && (
                            <p className="text-xs text-purple-300 mt-1">
                              ⚡ {gpsPos.speed} km/h
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-3">
                          <p className="text-xs text-gray-400">⏳ Sin datos GPS</p>
                        </div>
                      )}

                      {/* Estado del seguro */}
                      <div className={`px-3 py-2 rounded-lg ${insuranceStatus.bg}`}>
                        <p className={`text-sm font-semibold ${insuranceStatus.color}`}>
                          {insuranceStatus.text}
                        </p>
                      </div>
                      {/* Botones de acción */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => router.push(`/vehicles/${vehicle.id}/edit`)}
                          className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-sm font-semibold transition"
                          title="Editar vehículo"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => router.push(`/vehicles/${vehicle.id}/insurance`)}
                          className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-semibold transition"
                        >
                          🛡️ Seguro
                        </button>
                        <button
                          onClick={() => router.push(`/vehicles/${vehicle.id}/gps`)}
                          className="px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-semibold transition"
                        >
                          📍 GPS
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}