import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import SortableTable, { Column, SortOrder } from '../../components/SortableTable';
import StarRating from '../../components/StarRating';
import { useDebounce } from '../../hooks/useDebounce';

interface Store {
  id: string;
  name: string;
  address: string;
  email: string;
  overallRating: number | null;
  userRating: number | null;
}

const UserStoreList: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const debouncedFilters = useDebounce(filters, 300);
  const [sort, setSort] = useState({ key: 'name', order: 'asc' as SortOrder });
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [ratingInput, setRatingInput] = useState<Record<string, number>>({});
  const limit = 10;

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sortBy: sort.key, sortOrder: sort.order, page: String(page), limit: String(limit) });
      if (debouncedFilters.name) params.set('name', debouncedFilters.name);
      if (debouncedFilters.address) params.set('address', debouncedFilters.address);
      const res = await api.get(`/stores?${params}`);
      setStores(res.data.stores);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sort, page]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleRate = async (storeId: string, hasRated: boolean) => {
    const rating = ratingInput[storeId];
    if (!rating) { toast.error('Please select a star rating'); return; }
    setSubmitting(storeId);
    try {
      if (hasRated) {
        await api.put(`/ratings/${storeId}`, { rating });
        toast.success('Rating updated!');
      } else {
        await api.post('/ratings', { storeId, rating });
        toast.success('Rating submitted!');
      }
      fetchStores();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to submit rating');
    } finally {
      setSubmitting(null);
    }
  };

  const hasFilters = Boolean(filters.name || filters.address);

  const columns: Column<Store>[] = [
    { key: 'name', label: 'Store Name', sortable: true, render: (s) => <span className="font-medium text-slate-900">{s.name}</span> },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'overallRating', label: 'Overall Rating', render: (s) =>
        s.overallRating !== null ? (
          <div className="flex items-center gap-2">
            <StarRating value={s.overallRating} readOnly size="sm" />
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full tabular-nums">
              {s.overallRating.toFixed(1)}
            </span>
          </div>
        ) : <span className="text-slate-400 text-xs italic">No ratings yet</span>,
    },
    {
      key: 'userRating', label: 'Your Rating', render: (s) => {
        const currentRating = ratingInput[s.id] ?? s.userRating;
        const hasRated = s.userRating !== null;
        const hasChanged = ratingInput[s.id] !== undefined && ratingInput[s.id] !== s.userRating;
        const isSaving = submitting === s.id;

        return (
          <div className="inline-flex items-center gap-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl px-2.5 py-1.5">
            <StarRating
              value={currentRating}
              onChange={(val) => setRatingInput((p) => ({ ...p, [s.id]: val }))}
              size="sm"
            />
            <span className="text-xs font-semibold text-slate-600 min-w-[2.25rem] text-center tabular-nums">
              {currentRating ? `${currentRating}/5` : '—'}
            </span>
            <button
              onClick={() => handleRate(s.id, hasRated)}
              disabled={isSaving || !currentRating || (hasRated && !hasChanged)}
              className={`text-xs font-semibold px-3 py-1 rounded-lg transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                hasRated
                  ? hasChanged
                    ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-xs'
                    : 'bg-slate-200 text-slate-600'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
              }`}
            >
              {isSaving ? 'Saving...' : hasRated ? 'Update' : 'Submit'}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Browse Stores</h1>
        <p className="text-sm text-slate-500 mt-0.5">Search registered stores and submit or update your star rating</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            placeholder="Search by store name..."
            value={filters.name}
            onChange={(e) => { setFilters((p) => ({ ...p, name: e.target.value })); setPage(1); }}
            className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
          />
          <input
            placeholder="Search by address..."
            value={filters.address}
            onChange={(e) => { setFilters((p) => ({ ...p, address: e.target.value })); setPage(1); }}
            className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
          />
        </div>
        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => { setFilters({ name: '', address: '' }); setPage(1); }}
              className="text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-400 animate-pulse">Loading stores...</div>
      ) : (
        <SortableTable columns={columns} data={stores} onSort={(key, order) => setSort({ key, order })} sortKey={sort.key} sortOrder={sort.order} />
      )}

      <div className="flex justify-between items-center text-sm text-slate-500">
        <span>{total} {total === 1 ? 'store' : 'stores'}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3.5 py-1.5 border border-slate-300 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 font-medium transition cursor-pointer"
          >
            Previous
          </button>
          <span className="px-2 py-1 text-slate-700 font-medium">Page {page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page * limit >= total}
            className="px-3.5 py-1.5 border border-slate-300 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 font-medium transition cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserStoreList;
