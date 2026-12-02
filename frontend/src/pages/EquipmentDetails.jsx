import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import KYCModal from '../components/KYCModal';
import { Calendar, ChevronLeft, ChevronRight, MapPin, ShieldCheck, CheckCircle2, AlertTriangle, MessageSquare, ImageIcon } from 'lucide-react';
import { resolveImageUrl } from '../api/imageHelper';

const EquipmentDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);

  const [equipment, setEquipment] = useState(null);
  const [reviews, setReviews] = useState([]);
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
  const [contactLoading, setContactLoading] = useState(false);

  useEffect(() => {
    const fetchDetailsAndReviews = async () => {
      setLoading(true);
      setError('');
      try {
        const [eqRes, revRes] = await Promise.all([
          client.get(`/equipment/${id}`),
          client.get(`/reviews/equipment/${id}`)
        ]);

        if (eqRes.data && eqRes.data.success) {
          setEquipment(eqRes.data.data);
        }
        if (revRes.data && revRes.data.success) {
          setReviews(revRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load listing details and reviews:', err);
        setError('Could not retrieve equipment details. Listing may have been deleted.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetailsAndReviews();
  }, [id]);

  useEffect(() => {
    if (startDate && endDate && equipment) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const timeDiff = end.getTime() - start.getTime();
      const dayDiff = Math.round(timeDiff / (1000 * 3600 * 24));
      
      if (dayDiff > 0) {
        setTotalPrice(dayDiff * equipment.dailyRentalPrice);
      } else {
        setTotalPrice(0);
      }
    } else {
      setTotalPrice(0);
    }
  }, [startDate, endDate, equipment]);

  const getMinEndDate = () => {
    const base = startDate ? new Date(startDate) : new Date();
    base.setDate(base.getDate() + 1);
    return base.toISOString().split('T')[0];
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!user.kycVerified) {
      setIsKycModalOpen(true);
      return;
    }

    if (!startDate || !endDate || new Date(startDate) >= new Date(endDate)) {
      setBookingError('End date must be after start date.');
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
        setBookingSuccess('Booking request submitted successfully! ID is #' + response.data.data.id);
        setStartDate('');
        setEndDate('');
      }
    } catch (err) {
      console.error('Booking failed:', err);
      const message = err.response?.data?.message || 'Failed to submit booking request. Please check dates.';
      setBookingError(message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleContactOwner = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!user.kycVerified) {
      setIsKycModalOpen(true);
      return;
    }

    setContactLoading(true);
    try {
      const response = await client.post('/conversations', { equipmentId: parseInt(id) });
      if (response.data && response.data.success) {
        navigate(`/chat/${response.data.data.id}`);
      }
    } catch (err) {
      console.error('Failed to create/load conversation:', err);
      setBookingError(err.response?.data?.message || 'Failed to connect with equipment owner');
    } finally {
      setContactLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 text-center py-12">
        <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-xl font-medium">
          {error || 'Listing not found.'}
        </div>
        <Link to="/" className="text-blue-600 hover:text-blue-500 font-semibold inline-block">
          ← Back to Catalog
        </Link>
      </div>
    );
  }

  const hasImages = equipment.imageUrls && equipment.imageUrls.length > 0;
  const imageList = hasImages ? equipment.imageUrls.map(url => resolveImageUrl(url, 1000)) : [];

  return (
    <div className="space-y-6 font-sans">
      {/* Back Button */}
      <Link to="/" className="text-slate-500 hover:text-slate-900 flex items-center gap-1.5 text-sm font-bold transition-colors">
        <ChevronLeft className="h-4 w-4" /> Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Images & Detailed Specs & Reviews */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Image Slider */}
          <div className="bg-white border border-slate-200 rounded-xl p-2.5 shadow-stitch-sm">
            <div className="h-96 md:h-[450px] bg-slate-50 rounded-lg relative overflow-hidden flex items-center justify-center border border-slate-100">
              {hasImages ? (
                <>
                  <img src={imageList[activeImageIdx]} alt={equipment.title} className="w-full h-full object-contain" />
                  
                  {/* Prev Button */}
                  {imageList.length > 1 && (
                    <button
                      onClick={() => setActiveImageIdx((activeImageIdx - 1 + imageList.length) % imageList.length)}
                      className="absolute left-4 bg-white/90 hover:bg-white text-slate-800 p-2.5 rounded-full border border-slate-200 backdrop-blur-sm transition-all shadow-sm cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}

                  {/* Next Button */}
                  {imageList.length > 1 && (
                    <button
                      onClick={() => setActiveImageIdx((activeImageIdx + 1) % imageList.length)}
                      className="absolute right-4 bg-white/90 hover:bg-white text-slate-800 p-2.5 rounded-full border border-slate-200 backdrop-blur-sm transition-all shadow-sm cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}
                </>
              ) : (
                <div className="text-slate-400 flex flex-col items-center gap-2">
                  <ImageIcon className="h-16 w-16 text-slate-300" />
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
                      idx === activeImageIdx ? 'border-blue-600 scale-95' : 'border-slate-200 opacity-60'
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description & Details */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-0.5 rounded-lg text-xs font-bold uppercase tracking-wide">
                  {equipment.category}
                </span>
                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-0.5 rounded-lg text-xs font-bold uppercase tracking-wide">
                  Condition: {equipment.equipmentCondition}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">{equipment.title}</h1>
              <p className="text-sm text-slate-500 flex items-center gap-1 mt-2">
                <MapPin className="h-4 w-4 text-slate-400" /> {equipment.area}, {equipment.city}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="font-bold text-slate-800 mb-2">Listing Description</h3>
              <p className="text-slate-500 leading-relaxed text-sm">{equipment.description}</p>
            </div>

            <div className="border-t border-slate-100 pt-5 grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase tracking-wider font-semibold">Brand</span>
                <span className="font-bold text-slate-800">{equipment.brand}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase tracking-wider font-semibold">Model</span>
                <span className="font-bold text-slate-800">{equipment.model}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 bg-slate-50 p-4 rounded-xl border border-slate-200/60 flex items-center space-x-3 text-slate-500 text-sm">
              <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0" />
              <span>Owner details are validated. Communication is handled securely through the platform.</span>
            </div>
          </div>

          {/* Equipment Reviews list */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" /> Recent Reviews ({reviews.length})
              </h3>
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm font-semibold">
                No reviews submitted for this equipment listing yet.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <ReviewCard key={rev.id} review={rev} />
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Booking Panel & Price Widget */}
        <div className="space-y-6">
          
          {/* Price Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-4">
            <div>
              <span className="text-xs text-slate-400 block uppercase tracking-wider font-semibold">Daily Rate</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-extrabold text-blue-600">₹{equipment.dailyRentalPrice}</span>
                <span className="text-slate-400 text-sm font-semibold">/ day</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-400 block font-semibold">Security Deposit</span>
                <span className="font-bold text-slate-800">₹{equipment.securityDeposit}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block font-semibold">Listing Status</span>
                <span className="bg-accent-emerald-bg text-accent-emerald-text border border-accent-emerald-border/60 px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide">
                  {equipment.availabilityStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Booking Request Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-base">
              <Calendar className="h-5 w-5 text-blue-600" /> Book Equipment
            </h3>

            {/* Response Alerts */}
            {bookingSuccess && (
              <div className="bg-accent-emerald-bg border border-accent-emerald-border/60 text-accent-emerald-text p-3.5 rounded-lg flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="h-5 w-5 text-accent-emerald-text shrink-0 mt-0.5" />
                <span>{bookingSuccess}</span>
              </div>
            )}

            {bookingError && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-lg flex items-start gap-2.5 text-sm">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate && endDate <= nextStart) {
                      setEndDate('');
                    }
                  }}
                  disabled={bookingLoading || bookingSuccess || equipment.availabilityStatus !== 'AVAILABLE'}
                  className="bg-slate-50 border border-slate-200 text-slate-800 w-full p-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  min={getMinEndDate()}
                  required
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={bookingLoading || bookingSuccess || equipment.availabilityStatus !== 'AVAILABLE'}
                  className="bg-slate-50 border border-slate-200 text-slate-800 w-full p-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-semibold"
                />
              </div>

              {/* Price Calculation Widget */}
              {totalPrice > 0 && (
                <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-lg flex items-center justify-between text-sm">
                  <span className="text-slate-500 font-semibold">Calculated Total</span>
                  <span className="font-extrabold text-blue-600">₹{totalPrice}</span>
                </div>
              )}

              {/* Submit Button */}
              {user?.email === equipment.ownerEmail ? (
                <div className="bg-slate-100 text-slate-500 border border-slate-200 text-center py-2.5 rounded-lg text-sm font-bold">
                  You own this equipment
                </div>
              ) : equipment.availabilityStatus !== 'AVAILABLE' ? (
                <div className="bg-amber-50 text-amber-700 border border-amber-200 text-center py-2.5 rounded-lg text-sm font-bold">
                  Currently Unavailable ({equipment.availabilityStatus})
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={bookingLoading || bookingSuccess}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center cursor-pointer"
                >
                  {bookingLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    'Request Rental'
                  )}
                </button>
              )}
            </form>
            {user?.email !== equipment.ownerEmail && (
              <button
                type="button"
                onClick={handleContactOwner}
                disabled={contactLoading}
                className="w-full mt-3 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4 text-slate-500" />
                {contactLoading ? 'Opening Chat...' : 'Contact Owner'}
              </button>
            )}
          </div>

          {/* Owner details card with ratings */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Owner Profile</h4>
            <div className="flex items-center space-x-3.5">
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-sm font-bold border border-blue-100 text-blue-600">
                {equipment.ownerName.substring(0, 2).toUpperCase()}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800 leading-none">{equipment.ownerName}</p>
                <p className="text-xs text-slate-500 font-semibold leading-none">{equipment.ownerEmail}</p>
              </div>
            </div>

            {/* Owner rating aggregates info */}
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-500">Reputation Rating</span>
              <div className="flex items-center space-x-1.5">
                <StarRating rating={Math.round(equipment.ownerAverageRating)} starSize={12} />
                <span className="font-bold text-slate-800">{equipment.ownerAverageRating.toFixed(1)}</span>
                <span className="text-slate-400 font-normal">({equipment.ownerTotalReviews} reviews)</span>
              </div>
            </div>
          </div>

        </div>

      </div>
      <KYCModal isOpen={isKycModalOpen} onClose={() => setIsKycModalOpen(false)} />
    </div>
  );
};

export default EquipmentDetails;
