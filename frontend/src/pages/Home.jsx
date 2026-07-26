import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import marketplaceHero from '../assets/marketplace_hero.png';
import { Camera, ShieldCheck, MessageSquare, Zap, Star, ChevronDown, ChevronUp, ArrowRight, Video, Headphones, Layers, Disc, Settings } from 'lucide-react';
import { resolveImageUrl } from '../api/imageHelper';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  // Fetch some featured equipment for display
  useEffect(() => {
    const fetchFeatured = async () => {
      setLoading(true);
      try {
        const response = await client.get('/equipment', { params: { page: 0, size: 3, sort: 'createdAt,desc' } });
        if (response.data && response.data.success && response.data.data) {
          setFeatured(response.data.data.content || []);
        }
      } catch (err) {
        console.error('Failed to load featured listings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    { name: 'Cameras', icon: Camera, color: 'bg-blue-500/10 text-blue-600 border-blue-200/50' },
    { name: 'Lenses', icon: Disc, color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200/50' },
    { name: 'Drones', icon: Layers, iconName: 'drones', color: 'bg-violet-500/10 text-violet-600 border-violet-200/50' },
    { name: 'Lighting', icon: Zap, color: 'bg-amber-500/10 text-amber-600 border-amber-200/50' },
    { name: 'Audio', icon: Headphones, color: 'bg-rose-500/10 text-rose-600 border-rose-200/50' },
    { name: 'Accessories', icon: Settings, color: 'bg-slate-500/10 text-slate-600 border-slate-200/50' }
  ];

  const faqs = [
    { q: "Is registration free?", a: "Yes, creating an account is completely free. You can browse, search catalog, and view listings right away." },
    { q: "When do I need to complete identity verification?", a: "Identity verification (KYC approval) is required only before you list your own equipment, contact owners to start chats, or checkout booking requests." },
    { q: "What documents are accepted for KYC?", a: "We accept national ID cards, driver's licenses, and passports. A reviewer manually approves submissions to keep the platform secure." },
    { q: "How are rental handoffs coordinated?", a: "Once a booking is paid, you can chat with the owner to organize pick-up and drop-off, checking the items carefully during handover." }
  ];

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="space-y-20 font-sans pb-12">
      {/* 1. HERO BANNER */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-8 md:p-16 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-10 shadow-stitch-lg min-h-[500px]">
        <div className="space-y-6 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold text-blue-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Peer-to-Peer Verified Tech Rental
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Rent Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">Gear</span> Locally
          </h1>
          <p className="text-slate-400 text-base md:text-lg leading-relaxed">
            High-quality cinema cameras, lenses, drones, lighting, and audio equipment. Skip the heavy retail price tag—rent securely from creators in your city.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link to="/browse" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all text-center flex items-center justify-center gap-2">
              Browse Marketplace <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              onClick={() => {
                if (user) {
                  navigate('/my-equipment');
                } else {
                  navigate('/login');
                }
              }}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-8 py-3.5 rounded-xl font-bold transition-all text-center"
            >
              List Your Equipment
            </button>
          </div>
        </div>
        <div className="relative w-64 h-64 md:w-96 md:h-80 bg-slate-805/20 border border-slate-700/60 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center shrink-0">
          <img src={marketplaceHero} alt="Marketplace Gear" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
          <div className="absolute bottom-6 left-6 right-6 text-center space-y-1">
            <span className="text-xs font-bold text-slate-400">Trusted by 20,000+ creators</span>
            <div className="flex justify-center gap-0.5 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-current" />)}
            </div>
          </div>
        </div>
      </div>

      {/* 2. POPULAR CATEGORIES */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Popular Categories</h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">Explore high-demand production gear categorized for your convenience.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/browse?category=${cat.name}`}
                className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 text-center transition-all hover:-translate-y-1 hover:shadow-stitch-md flex flex-col items-center justify-center space-y-3 cursor-pointer group"
              >
                <div className={`p-4 rounded-xl ${cat.color} group-hover:scale-110 transition-transform`}>
                  <IconComponent className="h-6 w-6" />
                </div>
                <span className="font-bold text-slate-800 text-sm">{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. FEATURED LISTINGS */}
      {featured.length > 0 && (
        <div className="space-y-8">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Featured Gear</h2>
              <p className="text-slate-500 text-sm">Recently added available items ready for immediate booking.</p>
            </div>
            <Link to="/browse" className="text-blue-600 hover:text-blue-700 font-bold text-sm flex items-center gap-1 group">
              See All Listings <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((eq) => {
              const hasImages = eq.imageUrls && eq.imageUrls.length > 0;
              const imageUrl = hasImages ? resolveImageUrl(eq.imageUrls[0], 500) : null;
              return (
                <div key={eq.id} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-stitch-sm hover:shadow-stitch-md transition-all flex flex-col group">
                  <div className="h-48 bg-slate-50 relative overflow-hidden flex items-center justify-center shrink-0 border-b border-slate-100">
                    {imageUrl ? (
                      <img src={imageUrl} alt={eq.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <Camera className="h-10 w-10 text-slate-300" />
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 border border-slate-200/60 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-blue-700 capitalize shadow-sm">
                      {eq.category}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-base text-slate-950 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {eq.title}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {eq.area}, {eq.city}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 block font-medium">Daily Rent</span>
                        <span className="text-lg font-extrabold text-blue-600">₹{eq.dailyRentalPrice}</span>
                      </div>
                      <Link to={`/equipment/${eq.id}`} className="bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 px-4 py-2 rounded-lg text-xs font-bold text-slate-700 transition-all">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. HOW IT WORKS */}
      <div className="bg-slate-50/50 border border-slate-200/60 rounded-3xl p-8 md:p-12 space-y-10 shadow-stitch-sm">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How RentTech Works</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">Get your gear or list your items in three simple steps.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-800 text-base">Browse & Select</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Explore listings, read rating metrics, filter by location, and find the perfect equipment package for your production goals.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-800 text-base">Verify Identity</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Submit your document verification (KYC). Security is our top priority. We verify everyone before they start negotiating.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-800 text-base">Coordinate & Build</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Start chat conversations with owners, request bookings, proceed with secure payments, and pick up your gear locally.
            </p>
          </div>
        </div>
      </div>

      {/* 5. WHY CHOOSE RENTTECH */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Designed for Complete <span className="text-blue-600">Trust</span> & Security
          </h2>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            RentTech was built from the ground up to solve the risks associated with peer-to-peer tech rentals. Our strict verification checkpoints protect every asset.
          </p>
          
          <div className="space-y-4 pt-2">
            <div className="flex gap-4 items-start">
              <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Mandatory KYC Gating</h4>
                <p className="text-slate-500 text-xs mt-0.5">Every chat request, listing upload, booking request, and payout is restricted to verified users.</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shrink-0">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Real-time Negotiation Chat</h4>
                <p className="text-slate-500 text-xs mt-0.5">Private WebSocket negotiation chat directly tied to the equipment asset page.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 rounded-3xl p-8 md:p-10 text-white shadow-stitch-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 h-64 w-64 bg-blue-500/10 rounded-full blur-3xl"></div>
          <h3 className="text-2xl font-bold mb-4">Start Earning Today</h3>
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            Have cameras, lenses, or lighting gear sitting on shelves? List them on RentTech and turn your hardware assets into monthly passive income safely.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/15 transition-all">
              Sign Up Free
            </Link>
            <Link to="/about" className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-2.5 rounded-lg text-sm font-bold border border-slate-750 transition-all">
              Learn More
            </Link>
          </div>
        </div>
      </div>

      {/* 6. TESTIMONIALS */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">What Creators Say</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">Read honest feedback from owners and filmmakers on RentTech.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-stitch-sm">
            <div className="flex gap-0.5 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-current" />)}
            </div>
            <p className="text-slate-600 text-xs italic leading-relaxed">
              "Rented a Red Komodo package for a commercial shoot in Bangalore. Handoff checks were seamless and the owner was verified and super helpful!"
            </p>
            <div>
              <p className="font-bold text-slate-900 text-sm">Praveen Kumar</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Independent Director</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-stitch-sm">
            <div className="flex gap-0.5 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-current" />)}
            </div>
            <p className="text-slate-600 text-xs italic leading-relaxed">
              "Listing my Sony FX3 on RentTech has helped me cover its purchase cost inside 3 months. KYC verification gives me complete peace of mind."
            </p>
            <div>
              <p className="font-bold text-slate-900 text-sm">Aishwarya S.</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gear Owner & DP</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-stitch-sm">
            <div className="flex gap-0.5 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-current" />)}
            </div>
            <p className="text-slate-600 text-xs italic leading-relaxed">
              "Excellent customer support. Had an issue with dates and the platform admin cleared up the status in minutes. Will definitely rent again!"
            </p>
            <div>
              <p className="font-bold text-slate-900 text-sm">Vikram Seth</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ad Film Producer</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7. FAQs */}
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-slate-500 text-sm">Everything you need to know about peer-to-peer safety and transactions.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-stitch-sm">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4.5 text-left flex justify-between items-center hover:bg-slate-50/50 transition-colors"
                >
                  <span className="font-bold text-slate-800 text-sm">{faq.q}</span>
                  {isOpen ? <ChevronDown className="h-4.5 w-4.5 text-slate-450" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-450 rotate-180" />}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-slate-500 text-xs leading-relaxed border-t border-slate-100 bg-slate-50/20">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 8. CALL TO ACTION SECTION */}
      <div className="bg-blue-600 text-white rounded-3xl p-8 md:p-12 text-center space-y-6 shadow-stitch-lg">
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Ready to Start Renting or Listing Gear?</h2>
        <p className="text-blue-100 text-sm md:text-base max-w-lg mx-auto">
          Join thousands of local filmmakers and owners on India's premier P2P tech equipment marketplace.
        </p>
        <div className="pt-4 flex flex-wrap gap-4 justify-center">
          <Link to="/register" className="bg-white hover:bg-slate-100 text-blue-600 px-8 py-3 rounded-lg font-bold shadow-md transition-colors text-center">
            Sign Up Now
          </Link>
          <Link to="/browse" className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-bold border border-blue-500/30 transition-colors text-center">
            Explore Catalog
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
