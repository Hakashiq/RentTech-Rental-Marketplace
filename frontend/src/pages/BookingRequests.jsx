import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import ReviewModal from '../components/ReviewModal';
import { useToast } from '../context/ToastContext';
import { Calendar, Check, X, MessageSquare, Award } from 'lucide-react';

const BookingRequests = () => {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review Modal state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [activeBooking, setActiveBooking] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/bookings/owner');
      if (response.data && response.data.success) {
        setRequests(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load owner requests:', err);
      setError('Could not retrieve incoming rental requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (id) => {
    if (!window.confirm('Are you sure you want to accept this rental request? This will block other rentals for overlapping dates.')) return;
    try {
      const response = await client.put(`/bookings/${id}/accept`);
      if (response.data && response.data.success) {
        showToast('Rental request accepted successfully.', 'success');
        setRequests(requests.map(req => req.id === id ? { ...req, bookingStatus: 'ACCEPTED' } : req));
      }
    } catch (err) {
      console.error('Accept failed:', err);
      showToast(err.response?.data?.message || 'Failed to accept booking request.', 'error');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this rental request?')) return;
    try {
      const response = await client.put(`/bookings/${id}/reject`);
      if (response.data && response.data.success) {
        showToast('Rental request rejected successfully.', 'success');
        setRequests(requests.map(req => req.id === id ? { ...req, bookingStatus: 'REJECTED' } : req));
      }
    } catch (err) {
      console.error('Reject failed:', err);
      showToast('Failed to reject booking request.', 'error');
    }
  };

  const handleCompleteBooking = async (id) => {
    if (!window.confirm('Mark this rental booking as COMPLETED? This confirms the gear has been returned safely.')) return;
    try {
      const response = await client.put(`/bookings/${id}/complete`);
      if (response.data && response.data.success) {
        showToast('Booking marked as COMPLETED! You can now write a review.', 'success');
        setRequests(requests.map(req => req.id === id ? { ...req, bookingStatus: 'COMPLETED' } : req));
      }
    } catch (err) {
      console.error('Completion failed:', err);
      showToast(err.response?.data?.message || 'Failed to complete booking.', 'error');
    }
  };

  const openReviewForm = (booking) => {
    setActiveBooking(booking);
    setIsReviewOpen(true);
  };

  const handleReviewSubmitted = (reviewData) => {
    showToast('Review for renter submitted successfully!', 'success');
    if (reviewData?.bookingId) {
      setRequests(prev => prev.map(req => req.id === reviewData.bookingId ? { ...req, hasReviewed: true } : req));
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">Incoming Rental Requests</h2>
        <p className="text-sm text-slate-500">Review and approve booking requests submitted by renters for your equipment</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm">
          <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-1">No requests received yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm">
            Once other community members try to rent your equipment listings, their booking requests will appear here for review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {requests.map((req) => (
            <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-bold tracking-wider uppercase bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                    Request #{req.id}
                  </span>
                  <span className={`inline-flex px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide border ${
                    req.bookingStatus === 'PENDING' ? 'bg-accent-amber-bg text-accent-amber-text border-accent-amber-border/60' :
                    req.bookingStatus === 'ACCEPTED' ? 'bg-slate-100 text-slate-700 border-slate-300' :
                    req.bookingStatus === 'PAYMENT_PENDING' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    req.bookingStatus === 'CONFIRMED' ? 'bg-accent-emerald-bg text-accent-emerald-text border-accent-emerald-border/60' :
                    req.bookingStatus === 'COMPLETED' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                    req.bookingStatus === 'REJECTED' ? 'bg-accent-rose-bg text-accent-rose-text border-accent-rose-border/60' :
                    'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {req.bookingStatus.replace('_', ' ')}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-slate-900 text-lg">
                  <Link to={`/equipment/${req.equipmentId}`} className="hover:text-blue-600 transition-colors">
                    {req.equipmentTitle}
                  </Link>
                </h3>

                <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                  <span>Renter: <strong className="text-slate-700">{req.renterEmail}</strong></span>
                  <span>Start: <strong className="text-slate-700">{req.startDate}</strong></span>
                  <span>End: <strong className="text-slate-700">{req.endDate}</strong></span>
                </div>
              </div>

              {/* Price and Approvals Wrapper */}
              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6 border-t border-slate-100 pt-3 md:pt-0 md:border-transparent">
                <div>
                  <span className="text-xs text-slate-500 block font-semibold">Payout Price</span>
                  <span className="text-xl font-extrabold text-blue-600">₹{req.totalPrice}</span>
                </div>

                <div className="flex items-center space-x-2">
                  {req.bookingStatus === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 p-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1 cursor-pointer"
                        title="Reject Request"
                      >
                        <X className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Reject</span>
                      </button>
                      
                      <button
                        onClick={() => handleAccept(req.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 transition-all flex items-center gap-1 cursor-pointer"
                        title="Accept Request"
                      >
                        <Check className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Accept</span>
                      </button>
                    </>
                  )}

                  {req.bookingStatus === 'ACCEPTED' && (
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                      Awaiting Renter Payment
                    </span>
                  )}

                  {req.bookingStatus === 'CONFIRMED' && (
                    <button
                      onClick={() => handleCompleteBooking(req.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-lg text-sm font-bold shadow-md shadow-emerald-600/10 transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Complete Rental"
                    >
                      <Check className="h-4.5 w-4.5" /> <span>Complete Rental</span>
                    </button>
                  )}

                  {req.bookingStatus === 'COMPLETED' && (
                    !req.hasReviewed ? (
                      <button
                        onClick={() => openReviewForm(req)}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Review Renter"
                      >
                        <MessageSquare className="h-4.5 w-4.5" /> <span>Review Renter</span>
                      </button>
                    ) : (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-lg text-xs font-bold">
                        Reviewed
                      </span>
                    )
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

export default BookingRequests;
