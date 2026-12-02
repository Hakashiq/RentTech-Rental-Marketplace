import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import KYCAlertBanner from '../components/KYCAlertBanner';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import { Camera, Calendar, User, ShieldCheck, ArrowRight, ListCollapse, Plus, Clock, MessageSquare } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    myEquipmentCount: 0,
    myBookingsCount: 0,
    incomingRequestsCount: 0
  });
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStatsAndReviews = async () => {
      setLoading(true);
      try {
        const [eqRes, bkRes, reqRes, revRes] = await Promise.all([
          client.get('/equipment/my'),
          client.get('/bookings/my'),
          client.get('/bookings/owner'),
          client.get(`/reviews/user/${user.id}`)
        ]);

        const myEquipment = eqRes.data?.data || [];
        const myBookings = bkRes.data?.data || [];
        const incomingRequests = reqRes.data?.data || [];
        const userReviews = revRes.data?.data || [];

        setStats({
          myEquipmentCount: myEquipment.length,
          myBookingsCount: myBookings.length,
          incomingRequestsCount: incomingRequests.filter(r => r.bookingStatus === 'PENDING').length
        });
        setMyReviews(userReviews);
      } catch (err) {
        console.error('Failed to load dashboard metrics and reviews:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role !== 'ROLE_ADMIN') {
      fetchDashboardStatsAndReviews();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Redirect admin directly to admin dashboard
  if (user?.role === 'ROLE_ADMIN') {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-white border border-slate-200 p-8 rounded-xl shadow-stitch-md">
        <ShieldCheck className="h-16 w-16 text-red-500 mx-auto" />
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Admin Dashboard</h2>
        <p className="text-slate-500">
          Welcome back, {user.fullName}. You have administrator permissions.
        </p>
        <Link to="/admin" className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all inline-block shadow-md shadow-red-600/10 cursor-pointer">
          Enter Admin Console
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* KYC Alert banner */}
      <KYCAlertBanner />

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-6 md:p-8 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-stitch-sm">
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Hello, {user.fullName}!</h2>
          <p className="text-sm text-slate-500 mt-1">Welcome back to your RentTech dashboard. Manage your gear and bookings here.</p>
          
          {/* User profile average rating and review count */}
          <div className="flex items-center space-x-2 pt-1">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wide">Your Reputation:</span>
            <StarRating rating={Math.round(user.averageRating)} starSize={14} />
            <span className="text-xs font-extrabold text-slate-800">{user.averageRating.toFixed(1)}</span>
            <span className="text-xs text-slate-500">({user.totalReviews} reviews received)</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/equipment/create" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-all flex items-center gap-1.5 cursor-pointer">
            <Plus className="h-4 w-4" /> List New Gear
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Metric 1: My Equipment */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-xl shadow-stitch-sm flex items-center justify-between group hover:border-slate-300 transition-all">
          <div className="space-y-2">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold">My Equipment</span>
            <span className="text-3xl font-extrabold text-slate-900 block">{stats.myEquipmentCount}</span>
            <Link to="/my-equipment" className="text-xs text-blue-600 hover:text-blue-500 font-semibold inline-flex items-center gap-1 transition-colors">
              Manage Gear <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
            <Camera className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2: My Bookings */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-xl shadow-stitch-sm flex items-center justify-between group hover:border-slate-300 transition-all">
          <div className="space-y-2">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold">My Bookings</span>
            <span className="text-3xl font-extrabold text-slate-900 block">{stats.myBookingsCount}</span>
            <Link to="/my-bookings" className="text-xs text-blue-600 hover:text-blue-500 font-semibold inline-flex items-center gap-1 transition-colors">
              Track Bookings <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
            <Calendar className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3: Pending Requests */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-xl shadow-stitch-sm flex items-center justify-between group hover:border-slate-300 transition-all">
          <div className="space-y-2">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold">Pending Requests</span>
            <span className="text-3xl font-extrabold text-slate-900 block">{stats.incomingRequestsCount}</span>
            <Link to="/booking-requests" className="text-xs text-blue-600 hover:text-blue-500 font-semibold inline-flex items-center gap-1 transition-colors">
              Review Requests <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Profile Reviews Section conforming to Stitch */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        
        {/* Left Side: User profile recent feedback list */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" /> Reviews Left For You ({myReviews.length})
          </h3>
          
          {myReviews.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-sm font-semibold shadow-stitch-sm">
              You haven't received any review feedback from other users yet.
            </div>
          ) : (
            <div className="space-y-4">
              {myReviews.map((rev) => (
                <ReviewCard key={rev.id} review={rev} />
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Quick navigation links */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-4 shadow-stitch-sm">
            <h3 className="text-base font-bold text-slate-800">Quick Actions</h3>
            
            <div className="space-y-3.5">
              <Link to="/my-bookings" className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors p-2 hover:bg-slate-50 rounded-lg">
                <span>View My Bookings</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/booking-requests" className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors p-2 hover:bg-slate-50 rounded-lg">
                <span>Incoming Rental Requests</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/chat" className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors p-2 hover:bg-slate-50 rounded-lg">
                <span>Messages Inbox</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/payments/my" className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors p-2 hover:bg-slate-50 rounded-lg">
                <span>Payment History</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/kyc/status" className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors p-2 hover:bg-slate-50 rounded-lg">
                <span>Verify KYC Identity</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
