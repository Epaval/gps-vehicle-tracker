'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth } from '@/lib/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Si estamos en login, no proteger
    if (pathname === '/admin/login') {
      setIsAuthorized(true);
      setLoading(false);
      return;
    }

    const checkAuth = () => {
      try {
        // Verificar autenticación
        if (!auth.isAuthenticated()) {
          window.location.href = '/admin/login';
          return;
        }

        // Verificar que sea admin
        if (!auth.isAdmin()) {
          auth.clear();
          window.location.href = '/dashboard';
          return;
        }

        // Todo OK
        setIsAuthorized(true);
      } catch (error) {
        console.error('Error verificando autenticación:', error);
        window.location.href = '/admin/login';
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [pathname]);

  // Si es login, renderizar sin navbar
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-blue-200">Verificando permisos...</div>
      </div>
    );
  }

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <nav className="bg-slate-800/50 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-white">🛡️ Panel Admin</h1>
            <div className="flex gap-2">
                <a href="/admin/dashboard" className="px-3 py-1 text-sm text-blue-300 hover:text-white transition">
                  Dashboard
                </a>
                <a href="/admin/users" className="px-3 py-1 text-sm text-blue-300 hover:text-white transition">
                  Clientes
                </a>
                <a href="/admin/invitations" className="px-3 py-1 text-sm text-blue-300 hover:text-white transition">
                  📧 Invitaciones
                </a>
              </div>
          </div>
          <div className="flex items-center gap-4">
            <a href="/dashboard" className="text-sm text-blue-300 hover:text-white transition">
              Ver App
            </a>
            <button
              onClick={() => {
                auth.clear();
                window.location.href = '/admin/login';
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-semibold transition"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        {children}
      </main>
    </div>
  );
}