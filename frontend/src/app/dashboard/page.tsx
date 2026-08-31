'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate: string;
  photos: Array<{ type: string; fileUrl: string }>;
  insurance?: {
    expirationDate: string;
    isActive: boolean;
  } | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || '{}') : {};
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVehicles();
  }, []);

const loadVehicles = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/my-vehicles`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    // ⚠️ AGREGA ESTO: Si el token es inválido, redirigir al login
    if (res.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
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
};

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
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
        bg: 'bg-red-500/20' 
      };
    }
    
    return { 
      text: `Activo (${expirationDate.toLocaleDateString()})`, 
      color: 'text-green-400', 
      bg: 'bg-green-500/20' 
    };
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">¡Bienvenido al Dashboard!</h1>
            <p className="text-xl text-blue-200">
              Hola, <span className="font-semibold text-white">{user.firstName || 'Usuario'}</span>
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
              {vehicles.filter(v => v.insurance && new Date(v.insurance.expirationDate) > new Date()).length}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold mb-2">Consultas GPS</h3>
            <p className="text-3xl font-bold text-purple-400">0</p>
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

                return (
                  <div key={vehicle.id} className="bg-white/10 backdrop-blur rounded-xl border border-white/20 overflow-hidden hover:shadow-2xl transition">
                   {/* Foto principal */}
                        <div className="h-48 bg-slate-800 flex items-center justify-center overflow-hidden relative">
                        {firstPhoto ? (
                            <Image
                            src={`http://localhost:3000${firstPhoto}`}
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
                        </div>

                    {/* Información */}
                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">
                          {vehicle.brand} {vehicle.model}
                        </h3>
                        <p className="text-blue-200">{vehicle.year} - {vehicle.color}</p>
                        <p className="text-sm text-gray-300">Placa: <span className="font-mono font-semibold">{vehicle.plate}</span></p>
                      </div>

                      {/* Estado del seguro */}
                      <div className={`px-3 py-2 rounded-lg ${insuranceStatus.bg}`}>
                        <p className={`text-sm font-semibold ${insuranceStatus.color}`}>
                          {insuranceStatus.text}
                        </p>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => router.push(`/vehicles/${vehicle.id}/insurance`)}
                          className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-semibold transition"
                        >
                          Gestionar Seguro
                        </button>
                        <button
                          onClick={() => router.push(`/vehicles/${vehicle.id}/gps`)}
                          className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-semibold transition"
                        >
                          Consultar GPS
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