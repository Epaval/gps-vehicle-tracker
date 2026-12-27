'use client';

import { useState, useEffect, useRef } from 'react';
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
  photos?: Array<{ id: string; type: string; fileUrl: string }>;
  documents?: Array<{ id: string; type: string; fileUrl: string }>;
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

  // Estados para archivos
  const [photoPreviews, setPhotoPreviews] = useState<(string | null)[]>([null, null, null, null, null]);
  const [titlePdfPreview, setTitlePdfPreview] = useState<string | null>(null);
  const [selectedPhotos, setSelectedPhotos] = useState<(File | null)[]>([null, null, null, null, null]);
  const [selectedTitlePdf, setSelectedTitlePdf] = useState<File | null>(null);

  const photoInputs = useRef<(HTMLInputElement | null)[]>([]);
  const titlePdfInput = useRef<HTMLInputElement | null>(null);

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

        // Cargar previews de fotos existentes
        if (found.photos) {
          const previews = [null, null, null, null, null];
          found.photos.forEach((photo) => {
            const index = parseInt(photo.type.replace('PHOTO_', '')) - 1;
            if (index >= 0 && index < 5) {
              previews[index] = photo.fileUrl.startsWith('http') ? photo.fileUrl : `${process.env.NEXT_PUBLIC_API_URL}${photo.fileUrl}`;
            }
          });
          setPhotoPreviews(previews);
        }

        // Cargar preview de PDF existente
        if (found.documents) {
          const titleDoc = found.documents.find((d) => d.type === 'TITULO_PDF');
          if (titleDoc) {
            setTitlePdfPreview(titleDoc.fileUrl.startsWith('http') ? titleDoc.fileUrl : `${process.env.NEXT_PUBLIC_API_URL}${titleDoc.fileUrl}`);
          }
        }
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

  const handlePhotoChange = (index: number, file: File | null) => {
    const newPhotos = [...selectedPhotos];
    newPhotos[index] = file;
    setSelectedPhotos(newPhotos);

    const newPreviews = [...photoPreviews];
    if (file) {
      newPreviews[index] = URL.createObjectURL(file);
    }
    setPhotoPreviews(newPreviews);
  };

  const handleTitlePdfChange = (file: File | null) => {
    setSelectedTitlePdf(file);
    if (file) {
      setTitlePdfPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const token = localStorage.getItem('accessToken');

      // Crear FormData para enviar archivos
      const formDataToSend = new FormData();
      formDataToSend.append('brand', formData.brand);
      formDataToSend.append('model', formData.model);
      formDataToSend.append('year', formData.year);
      formDataToSend.append('color', formData.color);
      if (formData.simNumber) {
        formDataToSend.append('simNumber', formData.simNumber);
      }

      // Agregar fotos seleccionadas
      selectedPhotos.forEach((photo, index) => {
        if (photo) {
          formDataToSend.append(`photo_${index + 1}`, photo);
        }
      });

      // Agregar PDF del título si fue seleccionado
      if (selectedTitlePdf) {
        formDataToSend.append('title_pdf', selectedTitlePdf);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${vehicleId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          // NO poner Content-Type, el navegador lo hace automáticamente con FormData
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
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-blue-300 hover:text-white flex items-center gap-2 mb-4 transition"
        >
          ← Volver
        </button>

        <h1 className="text-3xl font-bold text-white mb-6">Editar Vehículo</h1>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Datos del vehículo */}
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold text-white mb-4">Datos del Vehículo</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">Marca *</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">Modelo *</label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">Año *</label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                  min="1900"
                  max="2030"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">Color *</label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-blue-200 mb-2">Número SIM</label>
                <input
                  type="text"
                  name="simNumber"
                  value={formData.simNumber}
                  onChange={handleChange}
                  placeholder="0424-1234567"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Fotos del vehículo */}
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold text-white mb-4">Fotos del Vehículo</h2>
            <p className="text-sm text-blue-200 mb-4">
              Haz clic en cada foto para reemplazarla. Solo se subirán las fotos que selecciones.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {['Placa', 'Frontal', 'Trasera', 'Lateral Izq', 'Lateral Der'].map((label, index) => (
                <div key={index} className="space-y-2">
                  <label className="block text-sm font-medium text-blue-200">
                    Foto {label}
                  </label>
                  <div className="relative aspect-square bg-slate-700 rounded-lg overflow-hidden border-2 border-dashed border-slate-600 hover:border-blue-500 transition cursor-pointer">
                    {photoPreviews[index] ? (
                      <img
                        src={photoPreviews[index]}
                        alt={`Foto ${label}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-400 text-4xl">
                        +
                      </div>
                    )}
                    <input
                      ref={(el) => { photoInputs.current[index] = el; }}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoChange(index, e.target.files?.[0] || null)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  {photoPreviews[index] && (
                    <button
                      type="button"
                      onClick={() => {
                        handlePhotoChange(index, null);
                        if (photoInputs.current[index]) {
                          photoInputs.current[index].value = '';
                        }
                      }}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* PDF del Título */}
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold text-white mb-4">Documento del Título</h2>
            
            <div className="space-y-4">
              {titlePdfPreview ? (
                <div className="space-y-2">
                  <div className="bg-slate-700 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <svg className="w-8 h-8 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <p className="text-white font-medium">Título actual</p>
                        <a
                          href={titlePdfPreview}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-400 hover:text-blue-300"
                        >
                          Ver PDF
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleTitlePdfChange(null);
                        if (titlePdfInput.current) {
                          titlePdfInput.current.value = '';
                        }
                      }}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-sm">No hay PDF del título cargado</p>
              )}

              <div className="relative bg-slate-700 rounded-lg p-6 border-2 border-dashed border-slate-600 hover:border-blue-500 transition cursor-pointer">
                <div className="text-center">
                  <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="mt-2 text-sm text-slate-300">
                    {selectedTitlePdf ? selectedTitlePdf.name : 'Haz clic para subir nuevo PDF'}
                  </p>
                  <input
                    ref={titlePdfInput}
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleTitlePdfChange(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
