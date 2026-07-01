import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Tag, CheckCircle2, ShieldCheck, Info, AlertTriangle } from 'lucide-react';

const EquipmentDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [equipment, setEquipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Image Carousel State
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking Form State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await client.get(`/equipment/${id}`);
        if (response.data && response.data.success) {
          setEquipment(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load details:', err);
        setError('Could not retrieve equipment details. Listing may have been deleted.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // Total price live calculation
  useEffect(() => {
    if (startDate && endDate && equipment) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const timeDiff = end.getTime() - start.getTime();
      const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // inclusive of start day
      
      if (dayDiff > 0) {
        setTotalPrice(dayDiff * equipment.dailyRentalPrice);
      } else {
        setTotalPrice(0);
      }
    } else {
      setTotalPrice(0);
    }
  }, [startDate, endDate, equipment]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setBookingLoading(true);
    setBookingError('');
    setBookingSuccess('');

    try {
      const payload = {
        equipmentId: id,
        startDate,
        endDate
      };
      
      const response = await client.post('/bookings', payload);
      if (response.data && response.data.success) {
        setBookingSuccess('Booking request submitted successfully! Tracking number is #' + response.data.data.id);
        setStartDate('');
        setEndDate('');
      }
    } catch (err) {
      console.error('Booking failed:', err);
      // Friendly messaging for overlap errors or own booking rejections
      const message = err.response?.data?.message || 'Failed to submit booking request. Please check dates.';
      setBookingError(message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 text-center py-12">
        <div className="bg-rose-950/20 border border-rose-800/40 text-rose-300 p-6 rounded-xl font-medium">
          {error || 'Listing not found.'}
        </div>
        <Link to="/" className="text-violet-400 hover:text-violet-300 font-semibold inline-block">
          ← Back to Catalog
        </Link>
      </div>
    );
  }

  const hasImages = equipment.imageUrls && equipment.imageUrls.length > 0;
  const imageList = hasImages ? equipment.imageUrls.map(url => `http://localhost:8080${url}`) : [];

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link to="/" className="text-slate-400 hover:text-white flex items-center gap-1.5 text-sm font-semibold transition-colors">
        <ChevronLeft className="h-4 w-4" /> Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Images & Detailed Specs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Image Slider */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-2 shadow-md">
            <div className="h-96 md:h-[450px] bg-slate-950 rounded-xl relative overflow-hidden flex items-center justify-center">
              {hasImages ? (
                <>
                  <img src={imageList[activeImageIdx]} alt={equipment.title} className="w-full h-full object-contain" />
                  
                  {/* Prev Button */}
                  {imageList.length > 1 && (
                    <button
                      onClick={() => setActiveImageIdx((activeImageIdx - 1 + imageList.length) % imageList.length)}
                      className="absolute left-4 bg-slate-900/80 hover:bg-slate-900 text-white p-2 rounded-full border border-slate-800 backdrop-blur-sm transition-all"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}

                  {/* Next Button */}
                  {imageList.length > 1 && (
                    <button
                      onClick={() => setActiveImageIdx((activeImageIdx + 1) % imageList.length)}
                      className="absolute right-4 bg-slate-900/80 hover:bg-slate-900 text-white p-2 rounded-full border border-slate-800 backdrop-blur-sm transition-all"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}
                </>
              ) : (
                <div className="text-slate-700 flex flex-col items-center gap-2">
                  <Calendar className="h-16 w-16 text-slate-800" />
                  <span className="text-sm">No images uploaded for this listing</span>
                </div>
              )}
            </div>

            {/* Thumbnail Navigation */}
            {imageList.length > 1 && (
              <div className="flex gap-2.5 mt-3 px-2 overflow-x-auto">
                {imageList.map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-16 w-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      idx === activeImageIdx ? 'border-violet-500 scale-95' : 'border-slate-800 opacity-60'
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description & Details */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase">
                  {equipment.category}
                </span>
                <span className="bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                  Condition: {equipment.equipmentCondition}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">{equipment.title}</h1>
              <p className="text-sm text-slate-500 flex items-center gap-1 mt-1.5">
                <MapPin className="h-4 w-4 text-slate-600" /> {equipment.area}, {equipment.city}
              </p>
            </div>

            <div className="border-t border-slate-800/80 pt-4">
              <h3 className="font-bold text-slate-300 mb-2">Listing Description</h3>
              <p className="text-slate-400 leading-relaxed">{equipment.description}</p>
            </div>

            <div className="border-t border-slate-800/80 pt-4 grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-500 block uppercase tracking-wider">Brand</span>
                <span className="font-semibold text-slate-200">{equipment.brand}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block uppercase tracking-wider">Model</span>
                <span className="font-semibold text-slate-200">{equipment.model}</span>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex items-center space-x-3 text-slate-400 text-sm">
              <ShieldCheck className="h-5 w-5 text-violet-400 shrink-0" />
              <span>Owner details are validated. Communication is handled securely through the platform.</span>
            </div>
          </div>

        </div>

        {/* Right Side: Booking Panel & Price Widget */}
        <div className="space-y-6">
          
          {/* Price Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div>
              <span className="text-xs text-slate-500 block uppercase tracking-wider">Daily Rate</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-extrabold text-violet-400">₹{equipment.dailyRentalPrice}</span>
                <span className="text-slate-500 text-sm">/ day</span>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-3 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 block">Security Deposit</span>
                <span className="font-bold text-slate-300">₹{equipment.securityDeposit}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Listing Status</span>
                <span className="bg-emerald-950/20 text-emerald-400 border border-emerald-800/40 px-2 py-0.5 rounded text-xs font-semibold uppercase">
                  {equipment.availabilityStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Booking Request Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
              <Calendar className="h-5 w-5 text-violet-400" /> Book Equipment
            </h3>

            {/* Response Alerts */}
            {bookingSuccess && (
              <div className="bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 p-3.5 rounded-md flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{bookingSuccess}</span>
              </div>
            )}

            {bookingError && (
              <div className="bg-rose-950/20 border border-rose-800/40 text-rose-300 p-3.5 rounded-md flex items-start gap-2.5 text-sm">
                <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={bookingLoading || bookingSuccess}
                  className="bg-slate-950 border border-slate-800 text-slate-200 w-full p-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || new Date().toISOString().split('T')[0]}
                  required
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={bookingLoading || bookingSuccess}
                  className="bg-slate-950 border border-slate-800 text-slate-200 w-full p-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm cursor-pointer"
                />
              </div>

              {/* Price Calculation Widget */}
              {totalPrice > 0 && (
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg flex items-center justify-between text-sm">
                  <span className="text-slate-400">Calculated Total</span>
                  <span className="font-bold text-violet-400">₹{totalPrice}</span>
                </div>
              )}

              {/* Submit Button */}
              {user?.email === equipment.ownerEmail ? (
                <div className="bg-slate-800 text-slate-400 border border-slate-700 text-center py-2.5 rounded-lg text-sm font-semibold">
                  You own this equipment
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={bookingLoading || bookingSuccess}
                  className="w-full bg-violet-600 hover:bg-violet-500 text-white py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-violet-600/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                >
                  {bookingLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    'Request Rental'
                  )}
                </button>
              )}
            </form>
          </div>

          {/* Owner details card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Owner Profile</h4>
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-slate-950 flex items-center justify-center text-sm font-bold border border-slate-800 text-violet-400">
                {equipment.ownerFullName.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-200">{equipment.ownerFullName}</p>
                <p className="text-xs text-slate-500">{equipment.ownerEmail}</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default EquipmentDetails;
