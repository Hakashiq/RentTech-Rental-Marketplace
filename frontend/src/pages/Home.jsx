import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import KYCAlertBanner from '../components/KYCAlertBanner';
import { Search, MapPin, Grid, SlidersHorizontal, Image as ImageIcon } from 'lucide-react';

const Home = () => {
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Search, Filter and Pagination States
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState('createdAt,desc');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const categories = ['Cameras', 'Lenses', 'Drones', 'Gimbals', 'Lighting', 'Audio', 'Accessories'];
  const cities = ['Coimbatore', 'Peelamedu', 'Gandhipuram', 'RS Puram', 'Chennai', 'Bangalore'];

  const fetchEquipment = async () => {
    setLoading(true);
    setError('');
    try {
      // Build query URL
      const isSearch = category || city;
      const url = isSearch ? '/equipment/search' : '/equipment';
      
      const params = {
        page,
        size: 6,
        sort,
      };

      if (category) params.category = category;
      if (city) params.city = city;
      // Search active listings only
      if (isSearch) params.status = 'AVAILABLE';

      const response = await client.get(url, { params });
      if (response.data && response.data.success) {
        const pageData = response.data.data;
        setEquipmentList(pageData.content || []);
        setTotalPages(pageData.totalPages || 0);
        setTotalElements(pageData.totalElements || 0);
      }
    } catch (err) {
      console.error('Failed to load catalog:', err);
      setError('Could not retrieve catalog listings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [category, city, sort, page]);

  // Reset pagination on filter change
  const handleFilterChange = (filterType, value) => {
    setPage(0);
    if (filterType === 'category') setCategory(value);
    if (filterType === 'city') setCity(value);
    if (filterType === 'sort') setSort(value);
  };

  return (
    <div className="space-y-8">
      {/* KYC Alert banner */}
      <KYCAlertBanner />

      {/* Hero Section */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-violet-900/40 to-slate-900/60 border border-slate-800/80 p-8 md:p-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="space-y-4 max-w-xl">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Rent Premium <span className="text-violet-400">Gear</span> locally
          </h1>
          <p className="text-slate-400 text-lg">
            High-quality cinema cameras, drones, lenses, and production equipment. Verified listings, secure bookings.
          </p>
          <div className="pt-2">
            <Link to="/equipment/create" className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-lg font-semibold shadow-lg shadow-violet-500/25 transition-all inline-block">
              List Your Equipment
            </Link>
          </div>
        </div>
        <div className="relative w-64 h-48 md:w-80 md:h-56 bg-slate-950/40 border border-slate-800/50 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center shrink-0">
          <ImageIcon className="h-16 w-16 text-slate-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
          <div className="absolute bottom-4 left-4 right-4 text-center">
            <span className="text-xs font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2.5 py-1 rounded-full">Explore Catalog</span>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 md:p-6 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Category Dropdown */}
          <div className="relative">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-3 pr-8 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm appearance-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <Grid className="absolute right-3 top-3 h-4 w-4 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* City Dropdown */}
          <div className="relative">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">City</label>
            <div className="relative">
              <select
                value={city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-3 pr-8 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm appearance-none cursor-pointer"
              >
                <option value="">All Locations</option>
                {cities.map((ct) => (
                  <option key={ct} value={ct}>{ct}</option>
                ))}
              </select>
              <MapPin className="absolute right-3 top-3 h-4 w-4 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Sorting Dropdown */}
          <div className="relative">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Sort By</label>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-3 pr-8 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm appearance-none cursor-pointer"
              >
                <option value="createdAt,desc">Newest Listings</option>
                <option value="dailyRentalPrice,asc">Price: Low to High</option>
                <option value="dailyRentalPrice,desc">Price: High to Low</option>
              </select>
              <SlidersHorizontal className="absolute right-3 top-3 h-4 w-4 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Search/Clear Button */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setCategory('');
                setCity('');
                setSort('createdAt,desc');
                setPage(0);
              }}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-md text-sm font-semibold transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Equipment List Grid */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
        </div>
      ) : error ? (
        <div className="bg-rose-950/20 border border-rose-800/40 text-rose-300 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : equipmentList.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <ImageIcon className="h-12 w-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-1">No equipment found</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm">
            We couldn't find any listings matching your search filter options. Try expanding your search area or reset filters.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {equipmentList.map((eq) => {
              // Extract primary thumbnail URL if any images exist
              const hasImages = eq.imageUrls && eq.imageUrls.length > 0;
              const imageUrl = hasImages ? `http://localhost:8080${eq.imageUrls[0]}` : null;

              return (
                <div key={eq.id} className="bg-slate-900 border border-slate-800/80 rounded-xl overflow-hidden shadow-md hover:border-slate-700 transition-all flex flex-col group">
                  {/* Card Image */}
                  <div className="h-48 bg-slate-950 relative overflow-hidden flex items-center justify-center shrink-0">
                    {imageUrl ? (
                      <img src={imageUrl} alt={eq.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <ImageIcon className="h-12 w-12 text-slate-800" />
                    )}
                    <div className="absolute top-3 right-3 bg-slate-900/90 border border-slate-800/50 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-semibold text-violet-400 capitalize">
                      {eq.category}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg text-white group-hover:text-violet-400 transition-colors line-clamp-1">
                        {eq.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-600" /> {eq.area}, {eq.city}
                      </p>
                      <p className="text-sm text-slate-400 line-clamp-2">
                        {eq.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-500 block">Daily Rent</span>
                        <span className="text-xl font-extrabold text-violet-400">₹{eq.dailyRentalPrice}</span>
                      </div>
                      <Link to={`/equipment/${eq.id}`} className="bg-slate-800 hover:bg-violet-600 hover:text-white border border-slate-700 px-4 py-2 rounded-lg text-sm font-semibold text-slate-200 transition-all">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 pt-4">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-4 py-2 border border-slate-800 rounded-md text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-slate-500">
                Page {page + 1} of {totalPages} ({totalElements} items)
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-4 py-2 border border-slate-800 rounded-md text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
