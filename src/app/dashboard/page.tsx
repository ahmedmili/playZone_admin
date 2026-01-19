'use client';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { Users, UsersRound, Trophy, Building2, Calendar, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/lib/api/stats';

export default function DashboardPage() {
  const { data: statsData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => statsApi.getDashboardStats(),
  });

  const stats = [
    { 
      label: 'Utilisateurs', 
      value: statsData?.users?.toString() || '0', 
      icon: Users, 
      color: 'bg-blue-500' 
    },
    { 
      label: 'Équipes', 
      value: statsData?.teams?.toString() || '0', 
      icon: UsersRound, 
      color: 'bg-green-500' 
    },
    { 
      label: 'Matchs', 
      value: statsData?.matches?.toString() || '0', 
      icon: Trophy, 
      color: 'bg-yellow-500' 
    },
    { 
      label: 'Stades', 
      value: statsData?.stadiums?.toString() || '0', 
      icon: Building2, 
      color: 'bg-purple-500' 
    },
    { 
      label: 'Réservations', 
      value: statsData?.reservations?.toString() || '0', 
      icon: Calendar, 
      color: 'bg-red-500' 
    },
  ];

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Vue d'ensemble de la plateforme PlayZone</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-lg shadow p-6 border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Activité récente</h2>
            <p className="text-gray-500">Aucune activité récente</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Statistiques</h2>
            <p className="text-gray-500">Les statistiques seront disponibles prochainement</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
