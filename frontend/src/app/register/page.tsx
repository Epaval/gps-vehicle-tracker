'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PasswordInput from '@/components/PasswordInput';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    secondName: '',
    firstLastName: '',
    secondLastName: '',
    email: '',
    username: '',
    phone: '',
    idNumber: '',
    birthDate: '',
    password: '',
  });

  // ✅ NUEVO: Estado para confirmar contraseña
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (value: string) => {
    setFormData({ ...formData, password: value });
  };

  // ✅ Validación de contraseña completa
  const validatePassword = (password: string): string | null => {
    if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
    if (password.length > 15) return 'La contraseña no puede tener más de 15 caracteres';
    if (!/[A-Z]/.test(password)) return 'La contraseña debe tener al menos una mayúscula (A-Z)';
    if (!/[a-z]/.test(password)) return 'La contraseña debe tener al menos una minúscula (a-z)';
    if (!/[0-9]/.test(password)) return 'La contraseña debe tener al menos un número (0-9)';
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(password)) {
      return 'La contraseña debe tener al menos un carácter especial (!@#$...)';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // ✅ Validar contraseña
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        throw new Error(passwordError);
      }

      // ✅ Validar coincidencia
      if (formData.password !== confirmPassword) {
        throw new Error('Las contraseñas no coinciden');
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al registrar el usuario');
      }

      setSuccess('¡Registro exitoso! Revisa tu correo y redirigiendo al login...');
      
      setTimeout(() => {
        router.push('/login');
      }, 3000);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Verificar si la contraseña cumple todos los requisitos
  const isPasswordValid = () => {
    const p = formData.password;
    return (
      p.length >= 8 &&
      p.length <= 15 &&
      /[A-Z]/.test(p) &&
      /[a-z]/.test(p) &&
      /[0-9]/.test(p) &&
      /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(p)
    );
  };

  // ✅ NUEVO: Verificar coincidencia
  const passwordsMatch = () => {
    if (confirmPassword.length === 0) return null; // No evaluado aún
    return formData.password === confirmPassword;
  };

  const canSubmit = isPasswordValid() && passwordsMatch() === true;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4 py-8">
      <div className="w-full max-w-2xl bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Crear Cuenta</h1>
          <p className="text-blue-200">Completa tus datos para registrarte en GPS Vehicle Tracker</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm text-center">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nombres */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Primer Nombre *</label>
              <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Julio" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Segundo Nombre</label>
              <input type="text" name="secondName" value={formData.secondName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Antonio" />
            </div>
          </div>

          {/* Apellidos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Primer Apellido *</label>
              <input type="text" name="firstLastName" required value={formData.firstLastName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Pérez" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Segundo Apellido</label>
              <input type="text" name="secondLastName" value={formData.secondLastName} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Gómez" />
            </div>
          </div>

          {/* Contacto e Identificación */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Cédula / ID *</label>
              <input type="text" name="idNumber" required value={formData.idNumber} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="V-12345678" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Fecha de Nacimiento *</label>
              <input type="date" name="birthDate" required value={formData.birthDate} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 [color-scheme:dark]" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Teléfono *</label>
              <input type="tel" name="phone" required value={formData.phone} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="+584241234567" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Correo Electrónico *</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="correo@ejemplo.com" />
            </div>
          </div>

          {/* Cuenta */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Nombre de Usuario *</label>
              <input type="text" name="username" required value={formData.username} onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="jperez_2024" />
            </div>
            <div>
              <PasswordInput
                value={formData.password}
                onChange={handlePasswordChange}
                label="Contraseña *"
                placeholder="Crea una contraseña segura"
                minLength={8}
                maxLength={15}
                showStrength={true}
                showRequirements={true}
              />
            </div>
          </div>

          {/* ✅ NUEVO: Confirmar Contraseña */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-start-2">
              <PasswordInput
                value={confirmPassword}
                onChange={setConfirmPassword}
                label="Confirmar Contraseña *"
                placeholder="Repite la contraseña"
                showStrength={false}
                showRequirements={false}
                minLength={1}
                maxLength={100}
              />

              {/* ✅ Indicador de coincidencia en tiempo real */}
              {confirmPassword.length > 0 && (
                <div className="mt-2">
                  {passwordsMatch() === true ? (
                    <div className="flex items-center gap-2 text-green-400 text-sm">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Las contraseñas coinciden ✓</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-400 text-sm">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14L21.35 2.65M9 21a9 9 0 100-18 9 9 0 000 18z" />
                      </svg>
                      <span>Las contraseñas no coinciden</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Resumen de advertencia */}
          {formData.password.length > 0 && !isPasswordValid() && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
              <p className="text-xs text-yellow-200">
                ⚠️ <strong>Atención:</strong> Debes cumplir todos los requisitos de la contraseña.
              </p>
            </div>
          )}

          {isPasswordValid() && confirmPassword.length > 0 && passwordsMatch() === false && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
              <p className="text-xs text-yellow-200">
                ⚠️ <strong>Atención:</strong> Las contraseñas deben coincidir para continuar.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !canSubmit}
            className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 shadow-lg"
          >
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-blue-200 text-sm">
            ¿Ya tienes una cuenta?{' '}
            <a href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
              Inicia sesión aquí
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}