'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PasswordInput from '@/components/PasswordInput';

type Step = 'email' | 'code' | 'password' | 'success';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [step, setStep] = useState<Step>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // ⚠️ NUEVO

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al solicitar código');
      }

      setSuccess('✅ Si el email está registrado, recibirás un código de recuperación.');
      setStep('code');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-reset-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Código inválido o expirado');
      }

      setStep('password');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // ✅ Validaciones del lado cliente
    if (newPassword.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      setLoading(false);
      return;
    }

    if (newPassword.length > 15) {
      setError('La contraseña no puede tener más de 15 caracteres');
      setLoading(false);
      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      setError('La contraseña debe tener al menos una mayúscula');
      setLoading(false);
      return;
    }

    if (!/[a-z]/.test(newPassword)) {
      setError('La contraseña debe tener al menos una minúscula');
      setLoading(false);
      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      setError('La contraseña debe tener al menos un número');
      setLoading(false);
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(newPassword)) {
      setError('La contraseña debe tener al menos un carácter especial');
      setLoading(false);
      return;
    }

    // ✅ Validar coincidencia
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al resetear contraseña');
      }

      setSuccess('✅ Contraseña actualizada exitosamente. Ya puedes iniciar sesión.');
      setStep('success');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Verificar si la contraseña cumple todos los requisitos
  const isPasswordValid = () => {
    const p = newPassword;
    return (
      p.length >= 8 &&
      p.length <= 15 &&
      /[A-Z]/.test(p) &&
      /[a-z]/.test(p) &&
      /[0-9]/.test(p) &&
      /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(p)
    );
  };

  // ✅ Verificar coincidencia
  const passwordsMatch = () => {
    if (confirmPassword.length === 0) return null;
    return newPassword === confirmPassword;
  };

  const canSubmit = isPasswordValid() && passwordsMatch() === true;

  if (!isClient) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <p className="text-blue-200">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Recuperar Contraseña</h1>
          <p className="text-blue-200">
            {step === 'email' && 'Ingresa tu email para recibir un código'}
            {step === 'code' && 'Ingresa el código que recibiste por email'}
            {step === 'password' && 'Establece tu nueva contraseña segura'}
            {step === 'success' && '¡Contraseña actualizada!'}
          </p>
        </div>

        {/* Indicador de pasos */}
        {step !== 'success' && (
          <div className="flex justify-center gap-2 mb-6">
            {(['email', 'code', 'password'] as Step[]).map((s, idx) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded-full transition-all ${
                  ['email', 'code', 'password'].indexOf(step) >= idx
                    ? 'bg-blue-500'
                    : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        )}

        {/* Mensajes */}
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

        {/* Formulario */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
          {/* PASO 1: Email */}
          {step === 'email' && (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="tu@email.com"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition"
              >
                {loading ? 'Enviando...' : 'Enviar Código'}
              </button>
            </form>
          )}

          {/* PASO 2: Código OTP */}
          {step === 'code' && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="text-center mb-4">
                <p className="text-sm text-blue-200">
                  Código enviado a: <span className="font-semibold text-white">{email}</span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">
                  Código de 6 dígitos
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  maxLength={6}
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white text-center text-2xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold rounded-lg transition"
              >
                {loading ? 'Verificando...' : 'Verificar Código'}
              </button>
              <button
                type="button"
                onClick={() => setStep('email')}
                className="w-full py-2 text-blue-300 hover:text-white text-sm transition"
              >
                ← Cambiar email
              </button>
            </form>
          )}

          {/* PASO 3: Nueva contraseña con confirmación */}
          {step === 'password' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <PasswordInput
                value={newPassword}
                onChange={setNewPassword}
                label="Nueva contraseña"
                placeholder="Crea una contraseña segura"
                minLength={8}
                maxLength={15}
                showStrength={true}
                showRequirements={true}
              />

              {/* ✅ NUEVO: Campo de confirmación */}
              <PasswordInput
                value={confirmPassword}
                onChange={setConfirmPassword}
                label="Confirmar contraseña"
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
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span>Las contraseñas no coinciden</span>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <p className="text-xs text-blue-200">
                  💡 <strong>Tip:</strong> Usa una combinación de letras, números y símbolos para mayor seguridad.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || !canSubmit}
                className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition"
              >
                {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
              </button>
            </form>
          )}

          {/* PASO 4: Éxito */}
          {step === 'success' && (
            <div className="text-center space-y-4">
              <div className="text-6xl">🎉</div>
              <p className="text-white font-semibold">¡Contraseña actualizada!</p>
              <p className="text-sm text-blue-200">
                Ya puedes iniciar sesión con tu nueva contraseña.
              </p>
              <button
                onClick={() => router.push('/login')}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              >
                Ir al Login
              </button>
            </div>
          )}
        </div>

        {/* Link volver al login */}
        {step !== 'success' && (
          <div className="text-center mt-6">
            <button
              onClick={() => router.push('/login')}
              className="text-blue-300 hover:text-white text-sm transition"
            >
              ← Volver al inicio de sesión
            </button>
          </div>
        )}
      </div>
    </div>
  );
}