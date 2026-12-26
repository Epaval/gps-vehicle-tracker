'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Modal from '@/components/Modal';

interface User {
  id: string;
  firstName: string;
  email: string;
  username: string;
  phone: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  _count: { vehicles: number };
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // ✅ Modales
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{ id: string; username: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401 || res.status === 403) {
        router.push('/admin/login');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id: string, username: string) => {
    setSelectedUser({ id, username });
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;

    setDeleting(true);
    setShowDeleteModal(false);

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setUsers(users.filter((u) => u.id !== selectedUser.id));
      } else {
        const data = await res.json();
        setErrorMessage(data.message || 'Error al eliminar usuario');
        setShowErrorModal(true);
      }
    } catch (err: any) {
      setErrorMessage(err.message);
      setShowErrorModal(true);
    } finally {
      setDeleting(false);
      setSelectedUser(null);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.firstName.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Gestión de Clientes</h2>
          <p className="text-blue-200">{users.length} clientes registrados</p>
        </div>
        <button
          onClick={() => router.push('/admin/users/new')}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
        >
          + Nuevo Cliente
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Buscador */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre, email o username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabla */}
      <div className="bg-white/10 backdrop-blur rounded-xl border border-white/20 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-blue-200">Cargando...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-blue-200">No hay clientes</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Contacto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Vehículos</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase">Registro</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-blue-200 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{user.firstName}</div>
                      <div className="text-sm text-blue-200">@{user.username}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-white">{user.email}</div>
                      <div className="text-xs text-blue-200">{user.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm">
                        {user._count.vehicles}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.role === 'ADMIN' ? (
                        <span className="px-3 py-1 bg-red-500/20 text-red-300 rounded-full text-sm">Admin</span>
                      ) : user.emailVerified ? (
                        <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm">Verificado</span>
                      ) : (
                        <span className="px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-full text-sm">Pendiente</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-blue-200">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleDeleteClick(user.id, user.username)}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition"
                        >
                          Eliminar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ✅ Modal de confirmación de eliminación */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        type="warning"
        title="¿Eliminar Usuario?"
        message={`¿Estás seguro de eliminar al usuario "${selectedUser?.username}"? Esta acción no se puede deshacer y se eliminarán todos sus datos asociados.`}
        confirmText="Sí, Eliminar"
        cancelText="Cancelar"
        isLoading={deleting}
      />

      {/* ✅ Modal de error */}
      <Modal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        type="error"
        title="Error"
        message={errorMessage}
        confirmText="Entendido"
      />
    </div>
  );
}