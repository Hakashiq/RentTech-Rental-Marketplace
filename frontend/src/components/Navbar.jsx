import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Camera, User, LogOut, Shield, Menu, X, CheckSquare, List } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-violet-400 hover:text-violet-300 transition-colors">
              <Camera className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight text-white">RentTech</span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Browse Catalog
            </Link>

            {user ? (
              <>
                <Link to="/dashboard" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Dashboard
                </Link>
                <Link to="/my-bookings" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1">
                  <CheckSquare className="h-4 w-4" /> My Bookings
                </Link>
                <Link to="/my-equipment" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1">
                  <List className="h-4 w-4" /> My Equipment
                </Link>

                {user.role === 'ROLE_ADMIN' && (
                  <Link to="/admin" className="bg-red-950/40 text-red-400 hover:bg-red-950/60 border border-red-800/40 px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-1.5">
                    <Shield className="h-4 w-4" /> Admin Console
                  </Link>
                )}

                <div className="h-6 w-px bg-slate-800 mx-2"></div>

                {/* Profile Widget */}
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-200">{user.fullName}</p>
                    <p className="text-xs text-slate-500 capitalize">{user.role.replace('ROLE_', '').toLowerCase()}</p>
                  </div>
                  <button onClick={handleLogout} className="text-slate-400 hover:text-rose-400 p-2 rounded-md transition-colors" title="Logout">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Login
                </Link>
                <Link to="/register" className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-md text-sm font-medium shadow-lg shadow-violet-500/20 transition-all">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-400 hover:text-white p-2">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-2 pt-2 pb-4 space-y-1">
          <Link to="/" onClick={() => setIsOpen(false)} className="block text-slate-300 hover:text-white px-3 py-2 rounded-md text-base font-medium">
            Browse Catalog
          </Link>
          
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block text-slate-300 hover:text-white px-3 py-2 rounded-md text-base font-medium">
                Dashboard
              </Link>
              <Link to="/my-bookings" onClick={() => setIsOpen(false)} className="block text-slate-300 hover:text-white px-3 py-2 rounded-md text-base font-medium">
                My Bookings
              </Link>
              <Link to="/my-equipment" onClick={() => setIsOpen(false)} className="block text-slate-300 hover:text-white px-3 py-2 rounded-md text-base font-medium">
                My Equipment
              </Link>
              {user.role === 'ROLE_ADMIN' && (
                <Link to="/admin" onClick={() => setIsOpen(false)} className="block text-red-400 hover:bg-slate-800 px-3 py-2 rounded-md text-base font-medium">
                  Admin Console
                </Link>
              )}
              <div className="border-t border-slate-800 my-2 pt-2 flex items-center justify-between px-3">
                <div>
                  <p className="text-sm font-medium text-slate-200">{user.fullName}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role.replace('ROLE_', '').toLowerCase()}</p>
                </div>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="text-rose-400 hover:text-rose-300 flex items-center gap-1.5 text-sm font-medium">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              <Link to="/login" onClick={() => setIsOpen(false)} className="text-center text-slate-300 hover:text-white py-2 rounded-md text-sm font-medium">
                Login
              </Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="text-center bg-violet-600 hover:bg-violet-500 text-white py-2 rounded-md text-sm font-medium shadow-md shadow-violet-500/20">
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
