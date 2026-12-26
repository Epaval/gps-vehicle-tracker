'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewVehiclePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: new Date().getFullYear().toString(),
    color: '',
    plate: '',
    engineSerial: '',
    chassisSerial: '',
    simNumber: '', 
  });

  const [files, setFiles] = useState({
    photo_1: null as File | null,
    photo_2: null as File | null,
    photo_3: null as File | null,
    photo_4: null as File | null,
    photo_5: null as File | null,
    title_pdf: null as File | null,
  });

  const [previews, setPreviews] = useState<Record<string, string>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (key: string, file: File | null) => {
    setFiles({ ...files, [key]: file });

    if (file && key.startsWith('photo_')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => ({ ...prev, [key]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    } else if (key === 'title_pdf' && file) {
      setPreviews((prev) => ({ ...prev, [key]: file.name }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        throw new Error('No hay sesión activa. Inicia sesión nuevamente.');
      }

      const formDataToSend = new FormData();
      
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });

      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          formDataToSend.append(key, file);
        }
      });

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (res.status === 401) {
        localStorage.clear();
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al registrar el vehículo');
      }

      setSuccess('¡Vehículo registrado exitosamente!');
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const photoLabels: Record<string, string> = {
    photo_1: 'Foto de Placa',
    photo_2: 'Foto Frontal',
    photo_3: 'Foto Trasera',
    photo_4: 'Foto Lateral Izquierda',
    photo_5: 'Foto Lateral Derecha',
  };

  if (!isClient) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="text-blue-300 hover:text-white flex items-center gap-2 mb-4 transition"
          >
            ← Volver
          </button>
          <h1 className="text-3xl font-bold text-white">Registrar Nuevo Vehículo</h1>
          <p className="text-blue-200 mt-1">Completa los datos del vehículo y el equipo GPS</p>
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

        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 space-y-6">
          
          {/* Datos del Vehículo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Marca *</label>
              <input type="text" name="brand" required value={formData.brand} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Toyota" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Modelo *</label>
              <input type="text" name="model" required value={formData.model} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Corolla" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Año *</label>
              <input type="number" name="year" required min="1900" max="2030" value={formData.year} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Color *</label>
              <input type="text" name="color" required value={formData.color} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Blanco" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Placa *</label>
              <input type="text" name="plate" required value={formData.plate} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase" placeholder="ABC-123" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Serial de Motor *</label>
              <input type="text" name="engineSerial" required value={formData.engineSerial} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase" placeholder="ENG-123456" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Serial de Chasis *</label>
              <input type="text" name="chassisSerial" required value={formData.chassisSerial} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase" placeholder="CHS-123456" />
            </div>
          </div>

          {/* ⚠️ NUEVO CAMPO: Número SIM del equipo GPS */}
          <div className="border-t border-white/10 pt-6">
            <h3 className="text-lg font-semibold text-white mb-4">📡 Equipo GPS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">
                  Número SIM del equipo GPS *
                </label>
                <input 
                  type="text" 
                  name="simNumber" 
                  required 
                  value={formData.simNumber} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                  placeholder="0424-4388859" 
                />
                <p className="text-xs text-blue-200 mt-1">
                  Número de la SIM card asignado por la operadora (Digitel, Movistar, Movilnet)
                </p>
              </div>
              <div className="flex items-end">
                <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                  <p className="text-sm text-blue-200">
                    💡 Este número identifica el dispositivo GPS en la red celular y permite recibir datos en tiempo real.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Subida de Fotos */}
          <div className="border-t border-white/10 pt-6">
            <h3 className="text-lg font-semibold text-white mb-4">Fotos del Vehículo (5 requeridas)</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(photoLabels).map(([key, label]) => (
                <div key={key} className="space-y-2">
                  <label className="block text-xs font-medium text-blue-100">{label} *</label>
                  <div
                    onClick={() => fileInputRefs.current[key]?.click()}
                    className="aspect-square bg-white/5 border-2 border-dashed border-white/30 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-400 transition overflow-hidden"
                  >
                    {previews[key] ? (
                      <img src={previews[key]} alt={label} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl text-blue-300">+</span>
                    )}
                  </div>
                  <input
                    ref={(el) => (fileInputRefs.current[key] = el)}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange(key, e.target.files?.[0] || null)}
                  />
                  {files[key] && (
                    <p className="text-xs text-blue-200 truncate">{files[key]!.name}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Subida del PDF del Título */}
          <div className="border-t border-white/10 pt-6">
            <h3 className="text-lg font-semibold text-white mb-4">Documento del Título</h3>
            <div
              onClick={() => fileInputRefs.current['title_pdf']?.click()}
              className="bg-white/5 border-2 border-dashed border-white/30 rounded-lg p-6 flex items-center justify-center cursor-pointer hover:border-blue-400 transition"
            >
              {previews['title_pdf'] ? (
                <div className="text-center">
                  <span className="text-4xl">📄</span>
                  <p className="text-sm text-blue-200 mt-2 truncate max-w-xs">{previews['title_pdf']}</p>
                </div>
              ) : (
                <div className="text-center">
                  <span className="text-4xl">📄</span>
                  <p className="text-sm text-blue-200 mt-2">Haz clic para subir el PDF del título</p>
                </div>
              )}
            </div>
            <input
              ref={(el) => (fileInputRefs.current['title_pdf'] = el)}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFileChange('title_pdf', e.target.files?.[0] || null)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition duration-200 shadow-lg"
          >
            {loading ? 'Registrando vehículo...' : 'Registrar Vehículo'}
          </button>
        </form>
      </div>
    </div>
  );
}