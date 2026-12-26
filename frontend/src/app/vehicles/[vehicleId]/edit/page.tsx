'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate: string;
  engineSerial: string;
  chassisSerial: string;
  simNumber?: string | null;
  isActive: boolean;
}

export default function EditVehiclePage() {
  const router = useRouter();
  const params = useParams();
  const vehicleId = params.vehicleId as string;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: '',
    color: '',
    simNumber: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }
    loadVehicle();
  }, [router, vehicleId]);

  const loadVehicle = async () => {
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

      const vehicles = await res.json();
      const found = vehicles.find((v: Vehicle) => v.id === vehicleId);

      if (found) {
        setVehicle(found);
        setFormData({
          brand: found.brand,
          model: found.model,
          year: found.year.toString(),
          color: found.color,
          simNumber: found.simNumber || '',
        });
      }
    } catch (err) {
      setError('Error cargando el vehículo');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${vehicleId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          year: parseInt(formData.year),
          simNumber: formData.simNumber || null,
        }),
      });

      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al actualizar');
      }

      setSuccess('¡Vehículo actualizado correctamente!');
      setTimeout(() => router.push('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <p className="text-blue-200">Cargando vehículo...</p>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <p className="text-red-400">Vehículo no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-blue-300 hover:text-white flex items-center gap-2 mb-4 transition"
        >
          ← Volver
        </button>

        <h1 className="text-3xl font-bold text-white mb-2">Editar Vehículo</h1>
        <p className="text-blue-200 mb-6">
          {vehicle.brand} {vehicle.model} - Placa: <span className="font-mono">{vehicle.plate}</span>
        </p>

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

        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Marca</label>
              <input type="text" name="brand" required value={formData.brand} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Modelo</label>
              <input type="text" name="model" required value={formData.model} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Año</label>
              <input type="number" name="year" required min="1900" max="2030" value={formData.year} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Color</label>
              <input type="text" name="color" required value={formData.color} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {/* ⚠️ CAMPO SIM (lo más importante) */}
          <div className="border-t border-white/10 pt-4">
            <h3 className="text-lg font-semibold text-white mb-3">📡 Equipo GPS</h3>
            <label className="block text-sm font-medium text-blue-100 mb-1">
              Número SIM del dispositivo
            </label>
            <input type="text" name="simNumber" value={formData.simNumber} onChange={handleChange}
              placeholder="0424-4388859"
              className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-green-500" />
            <p className="text-xs text-blue-200 mt-1">
              Número de la SIM del equipo GPS instalado en el vehículo. 
              Este dato es necesario para recibir las coordenadas del dispositivo.
            </p>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-4 text-sm space-y-1">
            <p className="text-gray-400">No editables:</p>
            <p>Placa: <span className="text-white font-mono">{vehicle.plate}</span></p>
            <p>Serial Motor: <span className="text-white font-mono">{vehicle.engineSerial}</span></p>
            <p>Serial Chasis: <span className="text-white font-mono">{vehicle.chassisSerial}</span></p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition"
          >
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </form>
      </div>
    </div>
  );
}