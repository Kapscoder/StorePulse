import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { changePasswordSchema, ChangePasswordForm } from '../utils/validators';
import api from '../api/axios';

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordForm) => {
    try {
      await api.post('/auth/change-password', data);
      toast.success('Password changed successfully!');
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline mb-4 inline-flex items-center gap-1 cursor-pointer"
      >
        ← Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-slate-900">Change Password</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">Update your account password securely</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Current Password</label>
            <div className="relative">
              <input
                {...register('oldPassword')}
                type={showOld ? 'text' : 'password'}
                placeholder="Enter current password"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 pr-16 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowOld((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-700"
              >
                {showOld ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.oldPassword && <p className="text-rose-600 text-xs mt-1">{errors.oldPassword.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
            <div className="relative">
              <input
                {...register('newPassword')}
                type={showNew ? 'text' : 'password'}
                placeholder="8–16 chars, 1 uppercase, 1 special"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 pr-16 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-700"
              >
                {showNew ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.newPassword && <p className="text-rose-600 text-xs mt-1">{errors.newPassword.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 transition text-sm font-semibold shadow-sm shadow-indigo-600/20 disabled:opacity-60 cursor-pointer mt-2"
          >
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
