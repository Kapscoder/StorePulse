import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createStoreSchema, CreateStoreForm } from '../../utils/validators';
import api from '../../api/axios';

const AddStore: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateStoreForm>({
    resolver: zodResolver(createStoreSchema),
  });

  const onSubmit = async (data: CreateStoreForm) => {
    try {
      await api.post('/admin/stores', data);
      toast.success('Store and owner account created!');
      navigate('/admin/stores');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create store');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <Link to="/admin/stores" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium hover:underline mb-4 inline-block">
        ← Back to Stores
      </Link>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-slate-900">Add New Store</h2>
        <p className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-xl px-3.5 py-2.5 mt-3 mb-6">
          Creating a store will also create a Store Owner account linked to it.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <h3 className="font-semibold text-slate-800 text-sm">Store Details</h3>
          {(['name', 'email', 'address'] as const).map((field) => (
            <div key={field}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5 capitalize">
                {`Store ${field}`} {field === 'address' ? <span className="text-slate-400 font-normal">(optional)</span> : ''}
              </label>
              <input
                {...register(field)}
                placeholder={`Enter store ${field}`}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
              />
              {errors[field] && <p className="text-rose-600 text-xs mt-1">{errors[field]?.message}</p>}
            </div>
          ))}

          <div className="pt-4 mt-4 border-t border-slate-200 space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm">Store Owner Account</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Owner Name</label>
              <input
                {...register('ownerName')}
                placeholder="Owner full name"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
              />
              {errors.ownerName && <p className="text-rose-600 text-xs mt-1">{errors.ownerName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Owner Email</label>
              <input
                {...register('ownerEmail')}
                type="email"
                placeholder="owner@email.com"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
              />
              {errors.ownerEmail && <p className="text-rose-600 text-xs mt-1">{errors.ownerEmail.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Owner Password</label>
              <div className="relative">
                <input
                  {...register('ownerPassword')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="8–16 chars, 1 uppercase, 1 special"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 pr-16 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.ownerPassword && <p className="text-rose-600 text-xs mt-1">{errors.ownerPassword.message}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 transition text-sm font-semibold shadow-sm shadow-indigo-600/20 disabled:opacity-60 cursor-pointer mt-2"
          >
            {isSubmitting ? 'Creating...' : 'Create Store & Owner'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddStore;
