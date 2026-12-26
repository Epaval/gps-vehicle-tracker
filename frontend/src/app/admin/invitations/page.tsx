'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Modal from '@/components/Modal';

interface Invitation {
  id: string;
  email: string;
  firstName: string;
  firstLastName: string;
  phone: string;
  status: string;
  createdAt: string;
  expiresAt: string;
  acceptedAt: string | null;
}

export default function AdminInvitationsPage() {
  const router = useRouter();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('ALL');

  // ✅ Modales
  const [showResendModal, setShowResendModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<{ id: string; email: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    loadInvitations();
  }, []);

  const loadInvitations = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invitations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401 || res.status === 403) {
        router.push('/admin/login');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setInvitations(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendClick = (id: string, email: string) => {
    setSelectedInvitation({ id, email });
    setShowResendModal(true);
  };

  const handleResendConfirm = async () => {
    if (!selectedInvitation) return;

    setResending(true);
    setShowResendModal(false);

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invitations/${selectedInvitation.id}/resend`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al reenviar');
      }

      setSuccessMessage(`✅ Invitación reenviada exitosamente a ${selectedInvitation.email}`);
      setShowSuccessModal(true);
      loadInvitations();
    } catch (err: any) {
      setErrorMessage(err.message);
      setShowErrorModal(true);
    } finally {
      setResending(false);
      setSelectedInvitation(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      ACCEPTED: 'bg-green-500/20 text-green-300 border-green-500/30',
      EXPIRED: 'bg-red-500/20 text-red-300 border-red-500/30',
      REVOKED: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
    };
    const labels = {
      PENDING: '⏳ Pendiente',
      ACCEPTED: '✅ Aceptada',
      EXPIRED: '⏰ Expirada',
      REVOKED: '❌ Revocada',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const filteredInvitations = invitations.filter((inv) => {
    if (filter === 'ALL') return true;
    return inv.status === filter;
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">📧 Gestión de Invitaciones</h2>
          <p className="text-blue-200">{invitations.length} invitaciones enviadas</p>
        </div>
        <button
          onClick={() => router.push('/admin/users/new')}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
        >
          ✉️ Nueva Invitación
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Filtros */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['ALL', 'PENDING', 'ACCEPTED', 'EXPIRED', 'REVOKED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'bg-white/5 text-blue-200 hover:bg-white/10'
            }`}
          >
            {status === 'ALL' ? 'Todas' : status}
            {status !== 'ALL' && (
              <span className="ml-2 text-xs opacity-70">
                ({invitations.filter((i) => i.status === status).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lista de invitaciones */}
      <div className="bg-white/10 backdrop-blur rounded-xl border border-white/20 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-blue-200">Cargando...</div>
        ) : filteredInvitations.length === 0 ? (
          <div className="p-12 text-center text-blue-200">No hay invitaciones</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Enviada</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Expira</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-blue-200 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredInvitations.map((inv) => (
                  <tr key={inv.id} className="hover:bg-white/5 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{inv.firstName} {inv.firstLastName}</div>
                      <div className="text-xs text-blue-200">{inv.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-blue-200">{inv.email}</td>
                    <td className="px-6 py-4">{getStatusBadge(inv.status)}</td>
                    <td className="px-6 py-4 text-sm text-blue-200">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-blue-200">
                      {new Date(inv.expiresAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {inv.status === 'PENDING' || inv.status === 'EXPIRED' ? (
                        <button
                          onClick={() => handleResendClick(inv.id, inv.email)}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition"
                          title="Reenviar invitación"
                        >
                          🔄 Reenviar
                        </button>
                      ) : inv.status === 'ACCEPTED' ? (
                        <span className="text-xs text-green-400">
                          Aceptada el {new Date(inv.acceptedAt!).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">No disponible</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ✅ Modal de confirmación de reenvío */}
      <Modal
        isOpen={showResendModal}
        onClose={() => setShowResendModal(false)}
        onConfirm={handleResendConfirm}
        type="confirm"
        title="¿Reenviar Invitación?"
        message={`Se generará un nuevo enlace de activación y se enviará un email a ${selectedInvitation?.email}. El enlace anterior quedará invalidado.`}
        confirmText="Sí, Reenviar"
        cancelText="Cancelar"
        isLoading={resending}
      />

      {/* ✅ Modal de éxito */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        type="success"
        title="¡Invitación Reenviada!"
        message={successMessage}
        confirmText="Entendido"
      />

      {/* ✅ Modal de error */}
      <Modal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        type="error"
        title="Error al Reenviar"
        message={errorMessage}
        confirmText="Entendido"
      />
    </div>
  );
}