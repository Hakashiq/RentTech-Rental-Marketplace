import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import ReviewModal from '../components/ReviewModal';
import { Calendar, XOctagon, CheckCircle2, AlertTriangle, MessageSquare, Check, CreditCard, FileText } from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Review Modal state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [activeBooking, setActiveBooking] = useState(null);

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
        setBookings(bookings.map(bk => bk.id === id ? { ...bk, bookingStatus: 'CANCELLED' } : bk));
      }
    } catch (err) {
      console.error('Cancellation failed:', err);
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  const handleCompleteBooking = async (id) => {
    if (!window.confirm('Mark this rental booking as COMPLETED? This confirms the gear has been returned safely.')) return;
    try {
      const response = await client.put(`/bookings/${id}/complete`);
      if (response.data && response.data.success) {
        setSuccessMessage(`Booking completed successfully! You can now write a review.`);
        setTimeout(() => setSuccessMessage(''), 4000);
        setBookings(bookings.map(bk => bk.id === id ? { ...bk, bookingStatus: 'COMPLETED' } : bk));
      }
    } catch (err) {
      console.error('Completion failed:', err);
      alert(err.response?.data?.message || 'Failed to complete booking.');
    }
  };

  const openReviewForm = (booking) => {
    setActiveBooking(booking);
    setIsReviewOpen(true);
  };

  const handleReviewSubmitted = (reviewData) => {
    setSuccessMessage('Review submitted successfully! Thank you.');
    setTimeout(() => setSuccessMessage(''), 3000);
    if (reviewData?.bookingId) {
      setBookings(prev => prev.map(bk => bk.id === reviewData.bookingId ? { ...bk, hasReviewed: true } : bk));
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Rented Equipment Bookings</h2>
        <p className="text-sm text-slate-500">Track and manage equipment rental requests you have submitted</p>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg text-sm font-medium">
          {successMessage}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm">
          <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-1">No bookings made yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm mb-6">
            Browse our rental catalog, pick your gear, choose dates, and make your first booking request today.
          </p>
          <Link
            to="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-all inline-block"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm hover:border-slate-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-bold tracking-wider uppercase bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                    Booking #{booking.id}
                  </span>
                  <span className={`inline-flex px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide border ${
                    booking.bookingStatus === 'PENDING' ? 'bg-accent-amber-bg text-accent-amber-text border-accent-amber-border/60' :
                    booking.bookingStatus === 'ACCEPTED' ? 'bg-slate-100 text-slate-700 border-slate-300' :
                    booking.bookingStatus === 'PAYMENT_PENDING' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    booking.bookingStatus === 'CONFIRMED' ? 'bg-accent-emerald-bg text-accent-emerald-text border-accent-emerald-border/60' :
                    booking.bookingStatus === 'COMPLETED' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                    booking.bookingStatus === 'REJECTED' ? 'bg-accent-rose-bg text-accent-rose-text border-accent-rose-border/60' :
                    'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {booking.bookingStatus.replace('_', ' ')}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-slate-900 text-lg">
                  <Link to={`/equipment/${booking.equipmentId}`} className="hover:text-blue-600 transition-colors">
                    {booking.equipmentTitle}
                  </Link>
                </h3>

                <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                  <span>Start: <strong className="text-slate-700">{booking.startDate}</strong></span>
                  <span>End: <strong className="text-slate-700">{booking.endDate}</strong></span>
                  <span>Owner: <strong className="text-slate-700">{booking.ownerEmail}</strong></span>
                </div>
              </div>

              {/* Price and Action Wrapper */}
              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6 border-t border-slate-100 pt-3 md:pt-0 md:border-transparent">
                <div>
                  <span className="text-xs text-slate-400 block font-semibold">Total Price</span>
                  <span className="text-xl font-extrabold text-blue-600">₹{booking.totalPrice}</span>
                </div>

                <div className="flex items-center space-x-2">
                  {booking.bookingStatus === 'PENDING' && (
                    <button
                      onClick={() => handleCancelBooking(booking.id)}
                      className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 p-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                      title="Cancel Booking"
                    >
                      <XOctagon className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Cancel</span>
                    </button>
                  )}

                  {(booking.bookingStatus === 'ACCEPTED' || booking.bookingStatus === 'PAYMENT_PENDING') && (
                    <Link
                      to={`/checkout?bookingId=${booking.id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <CreditCard className="h-4.5 w-4.5" /> <span>Pay Now</span>
                    </Link>
                  )}

                  {booking.bookingStatus === 'CONFIRMED' && (
                    <div className="flex gap-2">
                      <Link
                        to={`/invoice/${booking.id}`}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5"
                      >
                        <FileText className="h-4 w-4 text-slate-500" /> <span className="hidden sm:inline">Invoice</span>
                      </Link>
                      <button
                        onClick={() => handleCompleteBooking(booking.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Mark Completed"
                      >
                        <Check className="h-4.5 w-4.5" /> <span>Complete</span>
                      </button>
                    </div>
                  )}

                  {booking.bookingStatus === 'COMPLETED' && (
                    <div className="flex gap-2">
                      <Link
                        to={`/invoice/${booking.id}`}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5"
                      >
                        <FileText className="h-4 w-4 text-slate-500" /> <span className="hidden sm:inline">Invoice</span>
                      </Link>
                      {!booking.hasReviewed ? (
                        <button
                          onClick={() => openReviewForm(booking)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
                          title="Write Review"
                        >
                          <MessageSquare className="h-4.5 w-4.5" /> <span>Leave Review</span>
                        </button>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-lg text-xs font-bold">
                          Reviewed
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Review Modal popup */}
      <ReviewModal
        booking={activeBooking}
        isOpen={isReviewOpen}
        onClose={() => { setIsReviewOpen(false); setActiveBooking(null); }}
        onReviewSubmitted={handleReviewSubmitted}
      />
    </div>
  );
};

export default MyBookings;
