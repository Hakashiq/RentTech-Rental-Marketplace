import React from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-6">
      <div className="relative">
        <Camera className="h-24 w-24 text-slate-800 animate-pulse" />
        <span className="absolute bottom-0 right-0 bg-violet-600 text-white font-extrabold px-2 py-0.5 rounded text-sm border-2 border-slate-950">
          404
        </span>
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold text-white">Page Not Found</h2>
        <p className="text-slate-500 max-w-sm mx-auto text-sm">
          The listing, request, or page you are trying to view does not exist or has been moved.
        </p>
      </div>
      <div className="pt-2">
        <Link to="/" className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-lg font-semibold shadow-lg shadow-violet-600/25 transition-all inline-block">
          Return to Catalog
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
