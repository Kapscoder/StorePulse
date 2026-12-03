import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import SortableTable, { Column, SortOrder } from '../../components/SortableTable';
import { useDebounce } from '../../hooks/useDebounce';

interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: string;
  createdAt: string;
}

const roleBadge = (role: string) => {
  const colors: Record<string, string> = {
    admin: 'bg-rose-50 text-rose-700 border border-rose-200',
    normal_user: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    store_owner: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${colors[role] || 'bg-slate-100 text-slate-700'}`}>
      {role.replace('_', ' ')}
    </span>
  );
};

const AdminUserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const debouncedFilters = useDebounce(filters, 300);
  const [sort, setSort] = useState({ key: 'name', order: 'asc' as SortOrder });
  const [page, setPage] = useState(1);
  const limit = 10;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        sortBy: sort.key,
        sortOrder: sort.order,
        page: String(page),
        limit: String(limit),
      });
      if (debouncedFilters.name) params.set('name', debouncedFilters.name);
      if (debouncedFilters.email) params.set('email', debouncedFilters.email);
      if (debouncedFilters.address) params.set('address', debouncedFilters.address);
      if (debouncedFilters.role) params.set('role', debouncedFilters.role);
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sort, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const hasFilters = Boolean(filters.name || filters.email || filters.address || filters.role);

  const columns: Column<User>[] = [
    { key: 'name', label: 'Name', sortable: true, render: (u) => <span className="font-medium text-slate-900">{u.name}</span> },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (u) => roleBadge(u.role) },
    {
      key: 'actions', label: '', render: (u) => (
        <Link to={`/admin/users/${u.id}`} className="text-indigo-600 hover:text-indigo-800 hover:underline text-xs font-semibold">
          View →
        </Link>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage all registered users, store owners, and administrators</p>
        </div>
        <Link
          to="/admin/users/new"
          className="inline-flex items-center justify-center bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition shadow-sm shadow-indigo-600/20"
        >
          + Add User
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {(['name', 'email', 'address'] as const).map((f) => (
            <input
              key={f}
              placeholder={`Filter by ${f}...`}
              value={filters[f]}
              onChange={(e) => { setFilters((p) => ({ ...p, [f]: e.target.value })); setPage(1); }}
              className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
            />
          ))}
          <select
            value={filters.role}
            onChange={(e) => { setFilters((p) => ({ ...p, role: e.target.value })); setPage(1); }}
            className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition bg-white"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="normal_user">Normal User</option>
            <option value="store_owner">Store Owner</option>
          </select>
        </div>
        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => { setFilters({ name: '', email: '', address: '', role: '' }); setPage(1); }}
              className="text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-400 animate-pulse">Loading users...</div>
      ) : (
        <SortableTable
          columns={columns}
          data={users}
          onSort={(key, order) => setSort({ key, order })}
          sortKey={sort.key}
          sortOrder={sort.order}
        />
      )}

      {/* Pagination */}
      <div className="flex justify-between items-center text-sm text-slate-500">
        <span>{total} total {total === 1 ? 'user' : 'users'}</span>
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

export default AdminUserList;
