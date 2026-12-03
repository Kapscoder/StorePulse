import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import SortableTable, { Column, SortOrder } from '../../components/SortableTable';
import StarRating from '../../components/StarRating';
import { useDebounce } from '../../hooks/useDebounce';

interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  averageRating: number | null;
  owner: { name: string; email: string } | null;
}

const AdminStoreList: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const debouncedFilters = useDebounce(filters, 300);
  const [sort, setSort] = useState({ key: 'name', order: 'asc' as SortOrder });
  const [page, setPage] = useState(1);
  const limit = 10;

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sortBy: sort.key, sortOrder: sort.order, page: String(page), limit: String(limit) });
      if (debouncedFilters.name) params.set('name', debouncedFilters.name);
      if (debouncedFilters.email) params.set('email', debouncedFilters.email);
      if (debouncedFilters.address) params.set('address', debouncedFilters.address);
      const res = await api.get(`/admin/stores?${params}`);
      setStores(res.data.stores);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sort, page]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const hasFilters = Boolean(filters.name || filters.email || filters.address);

  const columns: Column<Store>[] = [
    { key: 'name', label: 'Store Name', sortable: true, render: (s) => <span className="font-medium text-slate-900">{s.name}</span> },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'averageRating', label: 'Rating', render: (s) =>
        s.averageRating !== null ? (
          <div className="flex items-center gap-2">
            <StarRating value={s.averageRating} readOnly size="sm" />
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full tabular-nums">
              {s.averageRating.toFixed(1)}
            </span>
          </div>
        ) : <span className="text-slate-400 text-xs italic">No ratings yet</span>,
    },
    { key: 'owner', label: 'Owner', render: (s) => s.owner ? <span className="text-slate-700 font-medium">{s.owner.name}</span> : '—' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stores</h1>
          <p className="text-sm text-slate-500 mt-0.5">Browse registered stores, view ratings, and onboard new store owners</p>
        </div>
        <Link
          to="/admin/stores/new"
          className="inline-flex items-center justify-center bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition shadow-sm shadow-indigo-600/20"
        >
          + Add Store
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['name', 'email', 'address'] as const).map((f) => (
            <input
              key={f}
              placeholder={`Filter by ${f}...`}
              value={filters[f]}
              onChange={(e) => { setFilters((p) => ({ ...p, [f]: e.target.value })); setPage(1); }}
              className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
            />
          ))}
        </div>
        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => { setFilters({ name: '', email: '', address: '' }); setPage(1); }}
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
        <span>{total} total {total === 1 ? 'store' : 'stores'}</span>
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

export default AdminStoreList;
