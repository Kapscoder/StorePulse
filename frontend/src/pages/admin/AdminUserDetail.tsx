import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

interface UserDetail {
  id: string;
  name: string;
  email: string;
  address: string;
  role: string;
  createdAt: string;
  ownedStore?: {
    id: string;
    name: string;
    address: string;
    averageRating: number | null;
  } | null;
}

const AdminUserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/admin/users/${id}`)
      .then((res) => setUser(res.data))
      .catch(() => toast.error('Failed to load user'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-5 w-28 bg-slate-200 rounded-md" />
        <div className="h-64 bg-slate-200 rounded-2xl" />
      </div>
    );
  }
  if (!user) return <div className="text-center mt-20 text-rose-500 font-medium">User not found</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/admin/users" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium hover:underline mb-4 inline-block">
        ← Back to Users
      </Link>
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 border border-indigo-200/60 flex items-center justify-center text-2xl font-bold text-indigo-700">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <span className="inline-block mt-1 bg-indigo-50 text-indigo-700 border border-indigo-200/70 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize">
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          {[
            ['Email', user.email],
            ['Address', user.address || '—'],
            ['Member since', new Date(user.createdAt).toLocaleDateString()],
          ].map(([label, val]) => (
            <div key={label} className="flex py-3">
              <span className="w-32 text-slate-500 font-medium shrink-0">{label}</span>
              <span className="text-slate-900">{val}</span>
            </div>
          ))}
        </div>

        {user.role === 'store_owner' && user.ownedStore && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <h3 className="font-semibold text-slate-800 mb-3 text-sm">Owned Store</h3>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2 text-sm">
              <div className="font-semibold text-slate-900">{user.ownedStore.name}</div>
              <div className="text-slate-500">{user.ownedStore.address || '—'}</div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-slate-500">Store Rating:</span>
                {user.ownedStore.averageRating !== null ? (
                  <>
                    <StarRating value={user.ownedStore.averageRating} readOnly size="sm" />
                    <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full tabular-nums">
                      {user.ownedStore.averageRating.toFixed(1)}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-400">No ratings yet</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUserDetail;
