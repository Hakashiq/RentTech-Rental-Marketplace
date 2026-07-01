import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { Calendar, Check, X, AlertTriangle } from 'lucide-react';

const BookingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
        setSuccessMessage('Rental request accepted successfully.');
        setTimeout(() => setSuccessMessage(''), 3000);
        // Refresh local state
        setRequests(requests.map(req => req.id === id ? { ...req, bookingStatus: 'ACCEPTED' } : req));
      }
    } catch (err) {
      console.error('Accept failed:', err);
      alert(err.response?.data?.message || 'Failed to accept booking request.');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this rental request?')) return;
    try {
      const response = await client.put(`/bookings/${id}/reject`);
      if (response.data && response.data.success) {
        setSuccessMessage('Rental request rejected successfully.');
        setTimeout(() => setSuccessMessage(''), 3000);
        // Refresh local state
        setRequests(requests.map(req => req.id === id ? { ...req, bookingStatus: 'REJECTED' } : req));
      }
    } catch (err) {
      console.error('Reject failed:', err);
      alert('Failed to reject booking request.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-white">Incoming Rental Requests</h2>
        <p className="text-sm text-slate-500">Review and approve booking requests submitted by renters for your equipment</p>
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
      ) : requests.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <Calendar className="h-12 w-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-1">No requests received yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm">
            Once other community members try to rent your equipment listings, their booking requests will appear here for review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {requests.map((req) => (
            <div key={req.id} className="bg-slate-900 border border-slate-800/80 rounded-xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    Request #{req.id}
                  </span>
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase ${
                    req.bookingStatus === 'PENDING' ? 'bg-amber-950/20 text-amber-400 border border-amber-800/40' :
                    req.bookingStatus === 'ACCEPTED' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-800/40' :
                    req.bookingStatus === 'REJECTED' ? 'bg-rose-950/20 text-rose-400 border border-rose-800/40' :
                    'bg-slate-950/40 text-slate-500 border border-slate-800'
                  }`}>
                    {req.bookingStatus}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-white text-lg">
                  <Link to={`/equipment/${req.equipmentId}`} className="hover:text-violet-400 transition-colors">
                    {req.equipmentTitle}
                  </Link>
                </h3>

                <div className="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Renter: <strong className="text-slate-300">{req.renterEmail}</strong></span>
                  <span>Start: <strong className="text-slate-300">{req.startDate}</strong></span>
                  <span>End: <strong className="text-slate-300">{req.endDate}</strong></span>
                </div>
              </div>

              {/* Price and Approvals Wrapper */}
              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6 border-t border-slate-850 pt-3 md:pt-0 md:border-transparent">
                <div>
                  <span className="text-xs text-slate-500 block">Payout Price</span>
                  <span className="text-xl font-extrabold text-violet-400">₹{req.totalPrice}</span>
                </div>

                {req.bookingStatus === 'PENDING' ? (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleReject(req.id)}
                      className="bg-slate-950 hover:bg-rose-950/20 text-slate-400 hover:text-rose-400 border border-slate-850 p-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1"
                      title="Reject Request"
                    >
                      <X className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Reject</span>
                    </button>
                    
                    <button
                      onClick={() => handleAccept(req.id)}
                      className="bg-violet-600 hover:bg-violet-500 text-white p-2.5 rounded-lg text-sm font-bold shadow-md shadow-violet-600/10 transition-colors flex items-center gap-1"
                      title="Accept Request"
                    >
                      <Check className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Accept</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">Processed</span>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingRequests;
