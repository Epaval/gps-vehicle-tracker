'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Stats {
  totalUsers: number;
  totalVehicles: number;
  activeVehicles: number;
  totalGpsQueries: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401 || res.status === 403) {
        router.push('/admin/login');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-blue-200 text-center py-12">Cargando estadísticas...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Dashboard Administrativo</h2>
        <p className="text-blue-200">Resumen general del sistema</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Clientes Registrados"
          value={stats?.totalUsers || 0}
          icon="👥"
          color="blue"
          onClick={() => router.push('/admin/users')}
        />
        <StatCard
          title="Vehículos Totales"
          value={stats?.totalVehicles || 0}
          icon="🚗"
          color="purple"
        />
        <StatCard
          title="Vehículos Activos"
          value={stats?.activeVehicles || 0}
          icon="🟢"
          color="green"
        />
        <StatCard
          title="Consultas GPS"
          value={stats?.totalGpsQueries || 0}
          icon="📍"
          color="yellow"
        />
      </div>

      {/* Acciones rápidas */}
      <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => router.push('/admin/users/new')}
            className="p-4 bg-blue-600/20 border border-blue-500/30 rounded-lg hover:bg-blue-600/30 transition text-left"
          >
            <div className="text-2xl mb-2">➕</div>
            <div className="text-white font-semibold">Nuevo Cliente</div>
            <div className="text-sm text-blue-200">Registrar un nuevo cliente</div>
          </button>

          <button
            onClick={() => router.push('/admin/users')}
            className="p-4 bg-purple-600/20 border border-purple-500/30 rounded-lg hover:bg-purple-600/30 transition text-left"
          >
            <div className="text-2xl mb-2">👥</div>
            <div className="text-white font-semibold">Gestionar Clientes</div>
            <div className="text-sm text-purple-200">Ver lista de clientes</div>
          </button>

          <button
            onClick={() => router.push('/dashboard')}
            className="p-4 bg-green-600/20 border border-green-500/30 rounded-lg hover:bg-green-600/30 transition text-left"
          >
            <div className="text-2xl mb-2">🚗</div>
            <div className="text-white font-semibold">Ver Aplicación</div>
            <div className="text-sm text-green-200">Ir al dashboard de cliente</div>
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, onClick }: {
  title: string;
  value: number;
  icon: string;
  color: string;
  onClick?: () => void;
}) {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
    purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/30',
    green: 'from-green-500/20 to-green-600/10 border-green-500/30',
    yellow: 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/30',
  };

  return (
    <div
      onClick={onClick}
      className={`bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} backdrop-blur rounded-xl p-6 border cursor-pointer hover:scale-105 transition-transform`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="text-3xl">{icon}</div>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-blue-200">{title}</div>
    </div>
  );
}