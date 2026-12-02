import React, { useState } from 'react';
import StarRating from './StarRating';
import client from '../api/client';
import { X, MessageSquare, AlertCircle } from 'lucide-react';

const ReviewModal = ({ booking, isOpen, onClose, onReviewSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Feedback comment is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        bookingId: booking.id,
        rating,
        comment: comment.trim()
      };
      
      const response = await client.post('/reviews', payload);
      if (response.data && response.data.success) {
        onReviewSubmitted(response.data.data);
        setComment('');
        setRating(5);
        onClose();
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
      const message = err.response?.data?.message || 'Failed to submit review request.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto font-sans" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop overlay */}
        <div className="fixed inset-0 bg-slate-500/75 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={onClose}></div>

        {/* Modal panel conforming to Stitch */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white border border-slate-200 rounded-xl text-left overflow-hidden shadow-stitch-lg transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-6 pt-6 pb-4 sm:p-6 sm:pb-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2" id="modal-title">
              <MessageSquare className="h-5 w-5 text-blue-600" /> Write a Review
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-200 rounded-lg transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="bg-white px-6 py-5 space-y-5">
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg flex items-center space-x-2 text-sm">
                  <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
                  <span className="font-semibold">{error}</span>
                </div>
              )}

              {/* Booking Info summary */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs text-slate-500 space-y-1 font-semibold">
                <p>Booking ID: <span className="text-slate-800 font-bold">#{booking.id}</span></p>
                <p>Equipment: <span className="text-slate-800 font-bold">{booking.equipmentTitle}</span></p>
                <p>Dates: <span className="text-slate-800 font-bold">{booking.startDate} to {booking.endDate}</span></p>
              </div>

              {/* Stars selector */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Rating Score</label>
                <div className="flex items-center space-x-2">
                  <StarRating
                    rating={rating}
                    interactive={true}
                    onRatingChange={setRating}
                    starSize={28}
                  />
                  <span className="text-sm font-bold text-slate-500">({rating} / 5 stars)</span>
                </div>
              </div>

              {/* Comment text */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Feedback Comment</label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  disabled={loading}
                  maxLength={1000}
                  className="bg-slate-50 border border-slate-200 text-slate-900 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400 font-medium"
                  placeholder="Share your experience renting this equipment or interacting with the user..."
                  required
                />
                <span className="text-xs text-slate-400 block mt-1 text-right font-semibold">{comment.length} / 1000 characters</span>
              </div>

            </div>

            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-all flex items-center justify-center cursor-pointer"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  'Submit Review'
                )}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
