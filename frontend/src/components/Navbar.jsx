import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import NotificationDrawer from './NotificationDrawer';
import renttechLogo from '../assets/renttech_logo.png';
import { Camera, User, LogOut, Shield, Menu, X, CheckSquare, List, Bell, CreditCard, MessageSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  
  // Notification States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    if (!user) return;
    try {
      const response = await client.get('/notifications/unread-count');
      if (response.data && response.data.success) {
        setUnreadCount(response.data.data || 0);
      }
    } catch (err) {
      console.error('Failed to poll unread count:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      // Poll every 10 seconds (standard polling for Placement Edition)
      const interval = setInterval(fetchUnreadCount, 10000);
      return () => clearInterval(interval);
    } else {
      setUnreadCount(0);
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200/80 shadow-stitch-sm font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
              <img src={renttechLogo} alt="RentTech Logo" className="h-9 w-9 object-contain" />
              <span className="font-bold text-xl tracking-tight text-slate-900">RentTech</span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-5">
            <Link to="/" className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-semibold transition-colors">
              Home
            </Link>

            {user ? (
              <>
                <Link to="/browse" className="text-slate-600 hover:text-slate-900 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors">
                  Browse
                </Link>
                <Link to="/dashboard" className="text-slate-600 hover:text-slate-900 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors">
                  Dashboard
                </Link>
                <Link to="/my-equipment" className="text-slate-600 hover:text-slate-900 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-1.5">
                  <List className="h-4 w-4" /> My Gear
                </Link>
                <Link to="/my-bookings" className="text-slate-600 hover:text-slate-900 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-1.5">
                  <CheckSquare className="h-4 w-4" /> Bookings
                </Link>
                <Link to="/chat" className="text-slate-600 hover:text-slate-900 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4" /> Messages
                </Link>
                <Link to="/payments/my" className="text-slate-600 hover:text-slate-900 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4" /> Payments
                </Link>

                {user.role === 'ROLE_ADMIN' && (
                  <Link to="/admin" className="bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/60 px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 shadow-sm">
                    <Shield className="h-4 w-4" /> Admin Dashboard
                  </Link>
                )}

                <div className="h-6 w-px bg-slate-200 mx-2"></div>

                {/* Notification Bell (Desktop) */}
                <button
                  onClick={() => setIsDrawerOpen(true)}
                  className="relative text-slate-400 hover:text-blue-600 p-2 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-extrabold flex items-center justify-center leading-none border border-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Profile Widget */}
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900 leading-tight">{user.fullName}</p>
                    <p className="text-xs text-slate-500 capitalize">{user.role.replace('ROLE_', '').toLowerCase()}</p>
                  </div>
                  <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer" title="Logout">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/browse" className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-semibold transition-colors">
                  Browse Equipment
                </Link>
                <Link to="/browse" className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-semibold transition-colors">
                  Categories
                </Link>
                <Link to="/about" className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-semibold transition-colors">
                  About
                </Link>
                <Link to="/contact" className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-semibold transition-colors">
                  Contact
                </Link>

                <div className="h-6 w-px bg-slate-200 mx-2"></div>

                <div className="flex items-center space-x-3">
                  <Link to="/login" className="text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-4.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 transition-all">
                    Sign Up
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Mobile triggers */}
          <div className="md:hidden flex items-center space-x-2">
            {user && (
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="relative text-slate-400 hover:text-blue-600 p-2 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-extrabold flex items-center justify-center leading-none border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-500 hover:text-slate-900 p-2 cursor-pointer">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-2 pt-2 pb-4 space-y-1 shadow-sm">
          <Link to="/" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
            Home
          </Link>
          
          {user ? (
            <>
              <Link to="/browse" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Browse
              </Link>
              <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                My Dashboard
              </Link>
              <Link to="/my-equipment" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                My Equipment
              </Link>
              <Link to="/my-bookings" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Bookings
              </Link>
              <Link to="/chat" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Messages
              </Link>
              <Link to="/payments/my" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Payments
              </Link>
              {user.role === 'ROLE_ADMIN' && (
                <Link to="/admin" onClick={() => setIsOpen(false)} className="block text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg text-base font-bold">
                  Admin Dashboard
                </Link>
              )}
              <div className="border-t border-slate-100 my-2 pt-2 flex items-center justify-between px-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{user.fullName}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role.replace('ROLE_', '').toLowerCase()}</p>
                </div>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="text-red-500 hover:text-red-600 flex items-center gap-1.5 text-sm font-bold cursor-pointer">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/browse" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Browse Equipment
              </Link>
              <Link to="/browse" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Categories
              </Link>
              <Link to="/about" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                About
              </Link>
              <Link to="/contact" onClick={() => setIsOpen(false)} className="block text-slate-600 hover:text-slate-950 px-3 py-2 rounded-lg text-base font-semibold">
                Contact
              </Link>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <Link to="/login" onClick={() => setIsOpen(false)} className="text-center text-slate-600 hover:text-slate-950 py-2 rounded-lg text-sm font-semibold">
                  Login
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-bold shadow-sm">
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </div>
      )}

      {/* Notification Drawer Slideover Panel */}
      <NotificationDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        onUnreadChange={fetchUnreadCount}
      />
    </nav>
  );
};

export default Navbar;
