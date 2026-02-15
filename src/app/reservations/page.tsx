'use client';

import { Suspense } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { reservationsApi, type Reservation } from '@/lib/api/reservations';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { Search, Edit, Trash2, Plus, Calendar } from 'lucide-react';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { SortableTh } from '@/components/ui/SortableTh';

const SEARCH_DEBOUNCE_MS = 400;

function ReservationsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const search = searchParams.get('search') ?? '';
  const statusFilter = searchParams.get('status') ?? '';

  const [searchInput, setSearchInput] = useState(search);
  const [sortBy, setSortBy] = useState(() => searchParams.get('sort_by') ?? 'start_datetime');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(() =>
    searchParams.get('sort_order') === 'asc' ? 'asc' : 'desc'
  );
  const skipSyncSortRef = useRef(false);
  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    if (skipSyncSortRef.current) {
      skipSyncSortRef.current = false;
      return;
    }
    setSortBy(searchParams.get('sort_by') ?? 'start_datetime');
    setSortOrder(searchParams.get('sort_order') === 'asc' ? 'asc' : 'desc');
  }, [searchParams]);

  useEffect(() => {
    const urlSearch = searchParams.get('search') ?? '';
    if (urlSearch === debouncedSearch) return;
    const params = new URLSearchParams(searchParams.toString());
    if (debouncedSearch) params.set('search', debouncedSearch);
    else params.delete('search');
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [debouncedSearch, pathname, router, searchParams]);

  const setPage = (updater: (p: number) => number) => {
    const next = updater(page);
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(Math.max(1, next)));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const setStatusFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('status', value);
    else params.delete('status');
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const setSort = (by: string, order: 'asc' | 'desc') => {
    skipSyncSortRef.current = true;
    setSortBy(by);
    setSortOrder(order);
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : searchParams.toString());
    params.set('sort_by', by);
    params.set('sort_order', order);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ['reservations', page, search, statusFilter, sortBy, sortOrder],
    queryFn: () =>
      reservationsApi.getAll({
        page,
        limit: 20,
        status: statusFilter || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      }),
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Réservations</h1>
            <p className="text-gray-600 mt-2">Gérer les réservations de la plateforme</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une réservation..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="confirmed">Confirmée</option>
              <option value="completed">Terminée</option>
              <option value="cancelled">Annulée</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            {error && (
              <div className="mx-6 mt-4 py-2 text-sm text-red-600">
                Erreur lors du chargement des réservations.
              </div>
            )}
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <SortableTh
                    label="Date"
                    sortKey="start_datetime"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={setSort}
                  />
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <SortableTh
                    label="Prix"
                    sortKey="total_price"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={setSort}
                  />
                  <SortableTh
                    label="Statut"
                    sortKey="status"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={setSort}
                  />
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Paiement
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <TableSkeleton cols={7} />
                ) : (
                data?.data.map((reservation: Reservation) => (
                  <tr key={reservation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div>{formatDate(reservation.start_datetime)}</div>
                          <div className="text-xs text-gray-500">
                            jusqu'à {formatDate(reservation.end_datetime)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">Stade #{reservation.stadium_id.slice(0, 8)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">User #{reservation.user_id.slice(0, 8)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {reservation.total_price.toFixed(2)} MAD
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(reservation.status)}`}>
                        {reservation.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          reservation.payment_status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : reservation.payment_status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {reservation.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Edit className="w-4 h-4" />
                        </button>
                        {reservation.status !== 'cancelled' && (
                          <button className="text-red-600 hover:text-red-900">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>

          {data && !isLoading && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Affichage de {data.data.length} sur {data.total} réservations
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                >
                  Précédent
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page * 20 >= (data.total ?? 0)}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default function ReservationsPage() {
  return (
    <Suspense fallback={<AdminLayout><div className="p-8">Chargement...</div></AdminLayout>}>
      <ReservationsPageContent />
    </Suspense>
  );
}
