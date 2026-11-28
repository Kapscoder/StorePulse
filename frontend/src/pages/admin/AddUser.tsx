import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createUserSchema, CreateUserForm } from '../../utils/validators';
import api from '../../api/axios';

const AddUser: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: 'normal_user' },
  });

  const onSubmit = async (data: CreateUserForm) => {
    try {
      await api.post('/admin/users', data);
      toast.success('User created!');
      navigate('/admin/users');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <Link to="/admin/users" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium hover:underline mb-4 inline-block">
        ← Back to Users
      </Link>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-slate-900">Add New User</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">Create a normal user or administrator account</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {(['name', 'email', 'address'] as const).map((field) => (
            <div key={field}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5 capitalize">
                {field} {field === 'address' ? <span className="text-slate-400 font-normal">(optional)</span> : ''}
              </label>
              <input
                {...register(field)}
                placeholder={field === 'email' ? 'user@example.com' : `Enter ${field}`}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
              />
              {errors[field] && <p className="text-rose-600 text-xs mt-1">{errors[field]?.message}</p>}
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                {...register('password')}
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
            {errors.password && <p className="text-rose-600 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
            <select
              {...register('role')}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition"
            >
              <option value="normal_user">Normal User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 transition text-sm font-semibold shadow-sm shadow-indigo-600/20 disabled:opacity-60 cursor-pointer mt-2"
          >
            {isSubmitting ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
