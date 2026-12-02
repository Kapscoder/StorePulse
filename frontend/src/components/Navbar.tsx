import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isAuthenticated || !user) return null;

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const homeLink = () => {
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'store_owner') return '/owner/dashboard';
    return '/stores';
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <nav className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to={homeLink()} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm shadow-xs group-hover:scale-105 transition-transform">
              S
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">StorePulse</span>
          </Link>

          {user.role === 'admin' && (
            <div className="hidden sm:flex items-center gap-1">
              <NavLink to="/admin/dashboard" className={navLinkClass}>Dashboard</NavLink>
              <NavLink to="/admin/users" className={navLinkClass}>Users</NavLink>
              <NavLink to="/admin/stores" className={navLinkClass}>Stores</NavLink>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 bg-slate-100/90 border border-slate-200/70 pl-1.5 pr-3 py-1 rounded-full">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="font-medium text-slate-800">{user.name}</span>
            <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs font-semibold capitalize">
              {user.role.replace('_', ' ')}
            </span>
          </div>

          {(user.role === 'normal_user' || user.role === 'store_owner') && (
            <Link
              to="/change-password"
              className="hidden sm:inline-flex text-sm font-medium text-slate-600 hover:text-indigo-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition"
            >
              Password
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="hidden sm:inline-flex border border-slate-300 text-slate-700 text-sm px-3.5 py-1.5 rounded-xl hover:bg-slate-100 font-medium transition cursor-pointer"
          >
            Logout
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="sm:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="sm:hidden mt-3 pt-3 border-t border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl">
            <span className="text-sm font-medium text-slate-800">{user.name}</span>
            <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs font-semibold capitalize">
              {user.role.replace('_', ' ')}
            </span>
          </div>

          {user.role === 'admin' && (
            <div className="flex flex-col gap-1">
              <NavLink to="/admin/dashboard" onClick={() => setMenuOpen(false)} className={navLinkClass}>Dashboard</NavLink>
              <NavLink to="/admin/users" onClick={() => setMenuOpen(false)} className={navLinkClass}>Users</NavLink>
              <NavLink to="/admin/stores" onClick={() => setMenuOpen(false)} className={navLinkClass}>Stores</NavLink>
            </div>
          )}

          {(user.role === 'normal_user' || user.role === 'store_owner') && (
            <Link
              to="/change-password"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Change Password
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-1.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
