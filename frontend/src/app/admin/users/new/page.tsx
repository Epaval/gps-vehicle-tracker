'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type ClientType = 'INDIVIDUAL' | 'COMPANY';

export default function AdminNewUserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clientType, setClientType] = useState<ClientType>('INDIVIDUAL');

  const [formData, setFormData] = useState({
    clientType: 'INDIVIDUAL' as ClientType,
    firstName: '',
    secondName: '',
    firstLastName: '',
    secondLastName: '',
    email: '',
    phone: '',
    idNumber: '',
    birthDate: '',
    companyName: '',
    companyRif: '',
  });

  // ✅ Verificar autenticación al montar
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('user');

    if (!token || !user) {
      router.push('/admin/login');
      return;
    }

    try {
      const userData = JSON.parse(user);
      if (userData.role !== 'ADMIN') {
        router.push('/dashboard');
      }
    } catch {
      router.push('/admin/login');
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleClientTypeChange = (type: ClientType) => {
    setClientType(type);
    setFormData({
      ...formData,
      clientType: type,
      companyName: type === 'INDIVIDUAL' ? '' : formData.companyName,
      companyRif: type === 'INDIVIDUAL' ? '' : formData.companyRif,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // ✅ Obtener token fresco
      const token = localStorage.getItem('accessToken');
      
      if (!token) {
        throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
      }

      // Validar campos de empresa
      if (clientType === 'COMPANY') {
        if (!formData.companyName.trim()) {
          throw new Error('El nombre de la empresa es obligatorio');
        }
        if (!formData.companyRif.trim()) {
          throw new Error('El RIF es obligatorio para empresas');
        }
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invitations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, // ✅ Asegurar que se envíe
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      // ✅ Manejar 401 (token expirado)
      if (res.status === 401) {
        localStorage.clear();
        throw new Error('Sesión expirada. Serás redirigido al login.');
      }

      // ✅ Manejar 403 (sin permisos)
      if (res.status === 403) {
        throw new Error('No tienes permisos de administrador.');
      }

      if (!res.ok) {
        throw new Error(data.message || 'Error al crear invitación');
      }

      setSuccess(`✅ Invitación creada. Email enviado a ${data.email}`);
      
      setTimeout(() => {
        router.push('/admin/users');
      }, 2500);
    } catch (err: any) {
      setError(err.message);
      
      // ✅ Redirigir al login si la sesión expiró
      if (err.message.includes('Sesión expirada')) {
        setTimeout(() => {
          router.push('/admin/login');
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <button onClick={() => router.back()} className="text-blue-300 hover:text-white mb-4 transition">
          ← Volver
        </button>
        <h2 className="text-3xl font-bold text-white mb-2">✉️ Invitar Nuevo Cliente</h2>
        <p className="text-blue-200">
          Se enviará un email con un enlace único de activación (expira en 72 horas)
        </p>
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

      <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20 space-y-4">
        
        {/* Radio buttons: Tipo de cliente */}
        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
          <label className="block text-sm font-medium text-blue-100 mb-3">
            Tipo de Cliente *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
              clientType === 'INDIVIDUAL' 
                ? 'border-blue-500 bg-blue-500/10' 
                : 'border-white/20 hover:border-white/40'
            }`}>
              <input
                type="radio"
                name="clientType"
                value="INDIVIDUAL"
                checked={clientType === 'INDIVIDUAL'}
                onChange={() => handleClientTypeChange('INDIVIDUAL')}
                className="w-5 h-5 text-blue-600"
              />
              <div>
                <div className="text-white font-semibold">👤 Persona Natural</div>
                <div className="text-xs text-blue-200">Particular sin empresa</div>
              </div>
            </label>

            <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
              clientType === 'COMPANY' 
                ? 'border-purple-500 bg-purple-500/10' 
                : 'border-white/20 hover:border-white/40'
            }`}>
              <input
                type="radio"
                name="clientType"
                value="COMPANY"
                checked={clientType === 'COMPANY'}
                onChange={() => handleClientTypeChange('COMPANY')}
                className="w-5 h-5 text-purple-600"
              />
              <div>
                <div className="text-white font-semibold">🏢 Empresa</div>
                <div className="text-xs text-blue-200">Requiere nombre y RIF</div>
              </div>
            </label>
          </div>
        </div>

        {/* Campos de empresa (solo si es COMPANY) */}
        {clientType === 'COMPANY' && (
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 space-y-4">
            <h3 className="text-sm font-semibold text-purple-300 flex items-center gap-2">
              🏢 Datos de la Empresa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">
                  Nombre de la Empresa *
                </label>
                <input
                  type="text"
                  name="companyName"
                  required
                  value={formData.companyName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Transportes XYZ C.A."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">
                  RIF *
                </label>
                <input
                  type="text"
                  name="companyRif"
                  required
                  value={formData.companyRif}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="J-12345678-9"
                />
              </div>
            </div>
          </div>
        )}

        {/* Datos del contacto */}
        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-300 mb-3">
            {clientType === 'COMPANY' ? '👤 Datos del Representante Legal' : '👤 Datos Personales'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Primer Nombre *</label>
              <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Segundo Nombre</label>
              <input type="text" name="secondName" value={formData.secondName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Primer Apellido *</label>
              <input type="text" name="firstLastName" required value={formData.firstLastName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Segundo Apellido</label>
              <input type="text" name="secondLastName" value={formData.secondLastName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Email *</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Teléfono *</label>
              <input type="tel" name="phone" required value={formData.phone} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">
                {clientType === 'COMPANY' ? 'Cédula del Representante *' : 'Cédula / ID *'}
              </label>
              <input type="text" name="idNumber" required value={formData.idNumber} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Fecha de Nacimiento *</label>
              <input type="date" name="birthDate" required value={formData.birthDate} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 [color-scheme:dark]" />
            </div>
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
          <p className="text-sm text-yellow-200">
            💡 <strong>Nota:</strong> El cliente recibirá un email con un enlace único para 
            crear su contraseña. El enlace expira en 72 horas y solo puede usarse una vez.
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={() => router.back()}
            className="flex-1 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition">
            Cancelar
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition">
            {loading ? 'Enviando...' : '✉️ Enviar Invitación'}
          </button>
        </div>
      </form>
    </div>
  );
}