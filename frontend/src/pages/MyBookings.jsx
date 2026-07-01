import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { Calendar, Trash2, ShieldCheck, ChevronRight, XOctagon } from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/bookings/my');
      if (response.data && response.data.success) {
        setBookings(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
      setError('Could not retrieve your booking requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;
    
    try {
      const response = await client.put(`/bookings/${id}/cancel`);
      if (response.data && response.data.success) {
        setSuccessMessage(`Booking request cancelled successfully.`);
        setTimeout(() => setSuccessMessage(''), 3000);
        // Refresh listings
        setBookings(bookings.map(bk => bk.id === id ? { ...bk, bookingStatus: 'CANCELLED' } : bk));
      }
    } catch (err) {
      console.error('Cancellation failed:', err);
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-white">My Rented Equipment Bookings</h2>
        <p className="text-sm text-slate-500">Track and manage equipment rental requests you have submitted</p>
      </div>

      {successMessage && (
        <div className="bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 p-4 rounded-lg text-sm">
          {successMessage}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
        </div>
      ) : error ? (
        <div className="bg-rose-950/20 border border-rose-800/40 text-rose-300 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <Calendar className="h-12 w-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-1">No bookings made yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm mb-6">
            Browse our rental catalog, pick your gear, choose dates, and make your first booking request today.
          </p>
          <Link
            to="/"
            className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all inline-block"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-slate-900 border border-slate-800/80 rounded-xl p-5 shadow-sm hover:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    Booking #{booking.id}
                  </span>
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase ${
                    booking.bookingStatus === 'PENDING' ? 'bg-amber-950/20 text-amber-400 border border-amber-800/40' :
                    booking.bookingStatus === 'ACCEPTED' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-800/40' :
                    booking.bookingStatus === 'REJECTED' ? 'bg-rose-950/20 text-rose-400 border border-rose-800/40' :
                    'bg-slate-950/40 text-slate-500 border border-slate-800'
                  }`}>
                    {booking.bookingStatus}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-white text-lg">
                  <Link to={`/equipment/${booking.equipmentId}`} className="hover:text-violet-400 transition-colors">
                    {booking.equipmentTitle}
                  </Link>
                </h3>

                <div className="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Start: <strong className="text-slate-300">{booking.startDate}</strong></span>
                  <span>End: <strong className="text-slate-300">{booking.endDate}</strong></span>
                  <span>Owner: <strong className="text-slate-300">{booking.ownerEmail}</strong></span>
                </div>
              </div>

              {/* Price and Action Wrapper */}
              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6 border-t border-slate-850 pt-3 md:pt-0 md:border-transparent">
                <div>
                  <span className="text-xs text-slate-500 block">Total Price</span>
                  <span className="text-xl font-extrabold text-violet-400">₹{booking.totalPrice}</span>
                </div>

                {booking.bookingStatus === 'PENDING' && (
                  <button
                    onClick={() => handleCancelBooking(booking.id)}
                    className="bg-slate-950 hover:bg-rose-950/30 text-slate-400 hover:text-rose-400 border border-slate-850 p-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
                    title="Cancel Booking"
                  >
                    <XOctagon className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Cancel</span>
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
