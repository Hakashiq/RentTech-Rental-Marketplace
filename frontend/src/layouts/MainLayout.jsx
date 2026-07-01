import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-slate-400 text-xs font-semibold">
        <p>© {new Date().getFullYear()} RentTech Marketplace. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default MainLayout;
