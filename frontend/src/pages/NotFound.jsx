import React from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-6 font-sans">
      <div className="relative">
        <Camera className="h-24 w-24 text-slate-200 animate-pulse" />
        <span className="absolute bottom-0 right-0 bg-blue-600 text-white font-extrabold px-2 py-0.5 rounded border-2 border-slate-50 text-sm shadow-md">
          404
        </span>
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Page Not Found</h2>
        <p className="text-slate-400 max-w-sm mx-auto text-sm font-medium leading-relaxed">
          The listing, request, or page you are trying to view does not exist or has been moved.
        </p>
      </div>
      <div className="pt-2">
        <Link to="/" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-blue-500/10 transition-all inline-block cursor-pointer">
          Return to Catalog
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
