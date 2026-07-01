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
      const isSearch = category || city;
      const url = isSearch ? '/equipment/search' : '/equipment';
      
      const params = {
        page,
        size: 6,
        sort,
      };

      if (category) params.category = category;
      if (city) params.city = city;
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

  const handleFilterChange = (filterType, value) => {
    setPage(0);
    if (filterType === 'category') setCategory(value);
    if (filterType === 'city') setCity(value);
    if (filterType === 'sort') setSort(value);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* KYC Alert banner */}
      <KYCAlertBanner />

      {/* Hero Section */}
      <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-blue-50 to-indigo-50/50 border border-blue-100/80 p-8 md:p-12 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-8 shadow-stitch-sm">
        <div className="space-y-4 max-w-xl">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Rent Premium <span className="text-blue-600">Gear</span> locally
          </h1>
          <p className="text-slate-500 text-base md:text-lg">
            High-quality cinema cameras, drones, lenses, and production equipment. Verified listings, secure bookings.
          </p>
          <div className="pt-2">
            <Link to="/equipment/create" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-blue-500/10 transition-all inline-block">
              List Your Equipment
            </Link>
          </div>
        </div>
        <div className="relative w-64 h-48 md:w-80 md:h-56 bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-stitch-md flex items-center justify-center shrink-0">
          <ImageIcon className="h-16 w-16 text-slate-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent"></div>
          <div className="absolute bottom-4 left-4 right-4 text-center">
            <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 rounded-full">Explore Catalog</span>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-6 shadow-stitch-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Category Dropdown */}
          <div className="relative">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-3 pr-8 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm appearance-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <Grid className="absolute right-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* City Dropdown */}
          <div className="relative">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">City</label>
            <div className="relative">
              <select
                value={city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-3 pr-8 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm appearance-none cursor-pointer"
              >
                <option value="">All Locations</option>
                {cities.map((ct) => (
                  <option key={ct} value={ct}>{ct}</option>
                ))}
              </select>
              <MapPin className="absolute right-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Sorting Dropdown */}
          <div className="relative">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Sort By</label>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-3 pr-8 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm appearance-none cursor-pointer"
              >
                <option value="createdAt,desc">Newest Listings</option>
                <option value="dailyRentalPrice,asc">Price: Low to High</option>
                <option value="dailyRentalPrice,desc">Price: High to Low</option>
              </select>
              <SlidersHorizontal className="absolute right-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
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
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg text-sm font-bold border border-slate-200 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Equipment List Grid */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-center font-medium">
          {error}
        </div>
      ) : equipmentList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm">
          <ImageIcon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-850 mb-1">No equipment found</h3>
          <p className="text-slate-400 max-w-sm mx-auto text-sm">
            We couldn't find any listings matching your search filter options. Try expanding your search area or reset filters.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {equipmentList.map((eq) => {
              const hasImages = eq.imageUrls && eq.imageUrls.length > 0;
              const imageUrl = hasImages ? `http://localhost:8080${eq.imageUrls[0]}` : null;

              return (
                <div key={eq.id} className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-stitch-sm hover:shadow-stitch-md hover:border-slate-350 transition-all flex flex-col group">
                  {/* Card Image */}
                  <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center shrink-0 border-b border-slate-100">
                    {imageUrl ? (
                      <img src={imageUrl} alt={eq.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <ImageIcon className="h-12 w-12 text-slate-300" />
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 border border-slate-200/60 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-blue-700 capitalize shadow-sm">
                      {eq.category}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {eq.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" /> {eq.area}, {eq.city}
                      </p>
                      <p className="text-sm text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                        {eq.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 block font-semibold">Daily Rent</span>
                        <span className="text-xl font-extrabold text-blue-600">₹{eq.dailyRentalPrice}</span>
                      </div>
                      <Link to={`/equipment/${eq.id}`} className="bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 px-4 py-2 rounded-lg text-sm font-bold text-slate-700 transition-all shadow-sm">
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
                className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-stitch-sm"
              >
                Previous
              </button>
              <span className="text-sm text-slate-500 font-semibold">
                Page {page + 1} of {totalPages} ({totalElements} items)
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-stitch-sm"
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
