'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import PasswordInput from '@/components/PasswordInput';
import Modal from '@/components/Modal';

interface InvitationData {
  firstName: string;
  secondName?: string;
  firstLastName: string;
  secondLastName?: string;
  email: string;
  phone: string;
  idNumber: string;
  birthDate: string;
  expiresAt: string;
}

export default function InvitePage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [invitation, setInvitation] = useState<InvitationData | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // ✅ Modal de éxito
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    validateToken();
  }, [token]);

  const validateToken = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/invitations/validate/${token}`,
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Invitación inválida o expirada');
      }

      setInvitation(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isPasswordValid = () => {
    const p = password;
    return (
      p.length >= 8 &&
      p.length <= 15 &&
      /[A-Z]/.test(p) &&
      /[a-z]/.test(p) &&
      /[0-9]/.test(p) &&
      /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(p)
    );
  };

  const passwordsMatch = () => {
    if (confirmPassword.length === 0) return null;
    return password === confirmPassword;
  };

  const canSubmit = isPasswordValid() && passwordsMatch() === true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invitations/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al activar la cuenta');
      }

      // ✅ Mostrar modal de éxito en lugar de alert
      setShowSuccessModal(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuccessConfirm = () => {
    setShowSuccessModal(false);
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-blue-200">Validando invitación...</p>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-8 max-w-md text-center">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-white mb-2">Invitación inválida</h2>
          <p className="text-red-200 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Bienvenido, {invitation?.firstName}
          </h1>
          <p className="text-green-200">
            Establece tu contraseña para activar tu cuenta
          </p>
        </div>

        {/* Datos prellenados */}
        <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10 mb-6">
          <h3 className="text-sm font-semibold text-green-300 mb-3">
            📋 Tus datos registrados:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-blue-200">Nombre:</span>
              <span className="text-white ml-2">
                {invitation?.firstName} {invitation?.secondName} {invitation?.firstLastName} {invitation?.secondLastName}
              </span>
            </div>
            <div>
              <span className="text-blue-200">Email:</span>
              <span className="text-white ml-2">{invitation?.email}</span>
            </div>
            <div>
              <span className="text-blue-200">Teléfono:</span>
              <span className="text-white ml-2">{invitation?.phone}</span>
            </div>
            <div>
              <span className="text-blue-200">Cédula:</span>
              <span className="text-white ml-2">{invitation?.idNumber}</span>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 space-y-4">
          {error && invitation && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          <PasswordInput
            value={password}
            onChange={setPassword}
            label="Crear contraseña"
            placeholder="Crea una contraseña segura"
            minLength={8}
            maxLength={15}
            showStrength={true}
            showRequirements={true}
          />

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

          {confirmPassword.length > 0 && (
            <div>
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
              💡 <strong>Importante:</strong> Guarda tu contraseña en un lugar seguro. 
              El enlace de activación solo puede usarse una vez.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || !canSubmit}
            className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition"
          >
            {submitting ? 'Activando...' : '🚀 Activar Mi Cuenta'}
          </button>
        </form>
      </div>

      {/* ✅ Modal de éxito */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        onConfirm={handleSuccessConfirm}
        type="success"
        title="¡Cuenta Activada!"
        message="Tu cuenta ha sido activada exitosamente. Serás redirigido al login para iniciar sesión."
        confirmText="Ir al Login"
      />
    </div>
  );
}