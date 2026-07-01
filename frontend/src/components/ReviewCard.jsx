import React from 'react';
import StarRating from './StarRating';
import { User, Calendar } from 'lucide-react';

const ReviewCard = ({ review, onAdminDelete, isAdmin = false }) => {
  return (
    <div className="bg-white border border-slate-200/80 p-5 rounded-xl shadow-stitch-sm space-y-3 relative group hover:border-slate-300 transition-all font-sans">
      
      {/* Review Header */}
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 text-sm font-bold">
            {review.reviewerName.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-tight">{review.reviewerName}</p>
            <p className="text-xs text-slate-400 font-semibold">{review.reviewerEmail}</p>
          </div>
        </div>

        {/* Stars and Date */}
        <div className="text-right">
          <StarRating rating={review.rating} starSize={14} />
          <span className="text-xs text-slate-400 flex items-center gap-1 mt-1 justify-end font-semibold">
            <Calendar size={12} /> {new Date(review.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Review Comment */}
      <p className="text-sm text-slate-500 leading-relaxed font-medium">
        "{review.comment}"
      </p>

      {/* Booking Context */}
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
        Booking: {review.equipmentTitle} (ID #{review.bookingId})
      </p>

      {/* Admin Delete Action conforms to Stitch */}
      {isAdmin && onAdminDelete && (
        <button
          onClick={() => onAdminDelete(review.id)}
          className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-800 border border-red-200/60 px-2 py-1 rounded-md text-xs font-bold transition-all shadow-sm cursor-pointer"
        >
          Remove review
        </button>
      )}

    </div>
  );
};

export default ReviewCard;
