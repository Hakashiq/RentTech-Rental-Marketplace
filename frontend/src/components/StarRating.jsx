import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, maxRating = 5, onRatingChange, interactive = false, starSize = 18 }) => {
  const stars = Array.from({ length: maxRating }, (_, idx) => idx + 1);

  return (
    <div className="flex items-center space-x-1">
      {stars.map((starVal) => {
        const isFilled = starVal <= rating;
        return (
          <button
            key={starVal}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRatingChange && onRatingChange(starVal)}
            className={`transition-colors p-0.5 rounded focus:outline-none ${
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            }`}
          >
            <Star
              size={starSize}
              className={`${
                isFilled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
