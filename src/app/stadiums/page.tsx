'use client';

import { Suspense } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { stadiumsApi, type Stadium } from '@/lib/api/stadiums';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { Search, Edit, Trash2, Plus, MapPin } from 'lucide-react';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { SortableTh } from '@/components/ui/SortableTh';

const SEARCH_DEBOUNCE_MS = 400;

function StadiumsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const search = searchParams.get('search') ?? '';
  const cityFilter = searchParams.get('city') ?? '';

  const [searchInput, setSearchInput] = useState(search);
  const [cityInput, setCityInput] = useState(cityFilter);
  const [sortBy, setSortBy] = useState(() => searchParams.get('sort_by') ?? 'created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(() =>
    searchParams.get('sort_order') === 'asc' ? 'asc' : 'desc'
  );
  const skipSyncSortRef = useRef(false);
  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
  const debouncedCity = useDebouncedValue(cityInput, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setSearchInput(search);
    setCityInput(cityFilter);
  }, [search, cityFilter]);

  useEffect(() => {
    if (skipSyncSortRef.current) {
      skipSyncSortRef.current = false;
      return;
    }
    setSortBy(searchParams.get('sort_by') ?? 'created_at');
    setSortOrder(searchParams.get('sort_order') === 'asc' ? 'asc' : 'desc');
  }, [searchParams]);

  useEffect(() => {
    const urlSearch = searchParams.get('search') ?? '';
    const urlCity = searchParams.get('city') ?? '';
    if (urlSearch === debouncedSearch && urlCity === debouncedCity) return;
    const params = new URLSearchParams(searchParams.toString());
    if (debouncedSearch) params.set('search', debouncedSearch);
    else params.delete('search');
    if (debouncedCity) params.set('city', debouncedCity);
    else params.delete('city');
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [debouncedSearch, debouncedCity, pathname, router, searchParams]);

  const setPage = (updater: (p: number) => number) => {
    const next = updater(page);
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(Math.max(1, next)));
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
    queryKey: ['stadiums', page, search, cityFilter, sortBy, sortOrder],
    queryFn: () =>
      stadiumsApi.getAll({
        page,
        limit: 20,
        search,
        city: cityFilter || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      }),
  });

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Stades</h1>
            <p className="text-gray-600 mt-2">Gérer les stades de la plateforme</p>
          </div>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <Plus className="w-4 h-4" />
            Ajouter
          </button>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un stade..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <input
              type="text"
              placeholder="Ville..."
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="overflow-x-auto">
            {error && (
              <div className="mx-6 mt-4 py-2 text-sm text-red-600">
                Erreur lors du chargement des stades.
              </div>
            )}
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <SortableTh
                    label="Stade"
                    sortKey="name"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={setSort}
                  />
                  <SortableTh
                    label="Localisation"
                    sortKey="city"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={setSort}
                  />
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sports
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Capacité
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <TableSkeleton cols={6} />
                ) : (
                data?.data.map((stadium: Stadium) => (
                  <tr key={stadium.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{stadium.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="w-4 h-4 mr-1" />
                        {stadium.city || 'N/A'}
                        {stadium.country && `, ${stadium.country}`}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {stadium.sport_types?.slice(0, 2).map((sport) => (
                          <span
                            key={sport}
                            className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800"
                          >
                            {sport}
                          </span>
                        ))}
                        {stadium.sport_types && stadium.sport_types.length > 2 && (
                          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                            +{stadium.sport_types.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {stadium.capacity || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          stadium.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {stadium.is_active ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          <Trash2 className="w-4 h-4" />
                        </button>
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
                Affichage de {data.data.length} sur {data.total} stades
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

export default function StadiumsPage() {
  return (
    <Suspense fallback={<AdminLayout><div className="p-8">Chargement...</div></AdminLayout>}>
      <StadiumsPageContent />
    </Suspense>
  );
}
