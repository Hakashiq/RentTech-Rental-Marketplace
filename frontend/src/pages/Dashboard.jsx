import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import KYCAlertBanner from '../components/KYCAlertBanner';
import { Camera, Calendar, User, ShieldCheck, ArrowRight, ListCollapse, Plus, Clock } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    myEquipmentCount: 0,
    myBookingsCount: 0,
    incomingRequestsCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setLoading(true);
      try {
        const [eqRes, bkRes, reqRes] = await Promise.all([
          client.get('/equipment/my'),
          client.get('/bookings/my'),
          client.get('/bookings/owner')
        ]);

        const myEquipment = eqRes.data?.data || [];
        const myBookings = bkRes.data?.data || [];
        const incomingRequests = reqRes.data?.data || [];

        setStats({
          myEquipmentCount: myEquipment.length,
          myBookingsCount: myBookings.length,
          incomingRequestsCount: incomingRequests.filter(r => r.bookingStatus === 'PENDING').length
        });
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role !== 'ROLE_ADMIN') {
      fetchDashboardStats();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  // Redirect admin directly to admin dashboard
  if (user?.role === 'ROLE_ADMIN') {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <ShieldCheck className="h-16 w-16 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-extrabold text-white">Admin Dashboard</h2>
        <p className="text-slate-400">
          Welcome back, {user.fullName}. You have administrator permissions.
        </p>
        <Link to="/admin" className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all inline-block shadow-lg shadow-rose-600/10">
          Enter Admin Console
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KYC Alert banner */}
      <KYCAlertBanner />

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-900/20 to-slate-900/40 border border-slate-850 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Hello, {user.fullName}!</h2>
          <p className="text-sm text-slate-400 mt-1">Welcome back to your RentTech dashboard. Manage your gear and bookings here.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/equipment/create" className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-violet-600/10 transition-all flex items-center gap-1">
            <Plus className="h-4 w-4" /> List New Gear
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Metric 1: My Equipment */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-sm flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 uppercase tracking-wider block font-semibold">My Equipment</span>
            <span className="text-3xl font-extrabold text-white block">{stats.myEquipmentCount}</span>
            <Link to="/my-equipment" className="text-xs text-violet-400 hover:text-violet-300 font-semibold inline-flex items-center gap-1 transition-colors">
              Manage Gear <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-12 w-12 rounded-xl bg-violet-950/30 text-violet-400 border border-violet-800/20 flex items-center justify-center">
            <Camera className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2: My Bookings */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-sm flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 uppercase tracking-wider block font-semibold">My Bookings</span>
            <span className="text-3xl font-extrabold text-white block">{stats.myBookingsCount}</span>
            <Link to="/my-bookings" className="text-xs text-violet-400 hover:text-violet-300 font-semibold inline-flex items-center gap-1 transition-colors">
              Track Bookings <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-12 w-12 rounded-xl bg-violet-950/30 text-violet-400 border border-violet-800/20 flex items-center justify-center">
            <Calendar className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3: Pending Requests */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-sm flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 uppercase tracking-wider block font-semibold">Pending Requests</span>
            <span className="text-3xl font-extrabold text-white block">{stats.incomingRequestsCount}</span>
            <Link to="/booking-requests" className="text-xs text-violet-400 hover:text-violet-300 font-semibold inline-flex items-center gap-1 transition-colors">
              Review Requests <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-12 w-12 rounded-xl bg-violet-950/30 text-violet-400 border border-violet-800/20 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        
        {/* Card 1: Explore Equipment */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-200">Rent Gear from Others</h3>
            <p className="text-sm text-slate-500">Browse and search the local catalog for premium lenses, cameras, lighting setups, or drone gear.</p>
          </div>
          <Link to="/" className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-lg text-sm text-center border border-slate-750 block transition-all">
            Browse Catalog
          </Link>
        </div>

        {/* Card 2: Identity Verification */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-200">Identity Verification</h3>
            <p className="text-sm text-slate-500">Submit government IDs and selfie photo files to unlock equipment publication rights.</p>
          </div>
          <Link to="/kyc/status" className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-lg text-sm text-center border border-slate-750 block transition-all">
            Verify KYC Status
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
