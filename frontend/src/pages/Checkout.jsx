import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Shield, Calendar, ArrowLeft, Camera, AlertTriangle, Smartphone } from 'lucide-react';

const Checkout = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Payment Form States
  const [paymentMethod, setPaymentMethod] = useState('MOCK_CARD');
  const [simulateStatus, setSimulateStatus] = useState('SUCCESS');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!bookingId) {
      setError('Invalid booking checkout request.');
      setLoading(false);
      return;
    }

    const fetchBooking = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await client.get(`/bookings/${bookingId}`);
        if (response.data && response.data.success) {
          setBooking(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load booking for checkout:', err);
        setError('Could not retrieve booking details for payment.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!booking || paying) return;

    setPaying(true);
    try {
      const payload = {
        bookingId: parseInt(bookingId),
        paymentMethod,
        simulateStatus
      };
      
      const response = await client.post('/payments', payload);
      if (response.data && response.data.success) {
        const payment = response.data.data;
        if (payment.paymentStatus === 'SUCCESS') {
          navigate(`/payment/success?paymentId=${payment.id}`);
        } else {
          navigate(`/payment/failure?paymentId=${payment.id}`);
        }
      }
    } catch (err) {
      console.error('Checkout transaction failed:', err);
      alert(err.response?.data?.message || 'Payment processing failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user && !user.kycVerified) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-white border border-slate-200 p-8 rounded-xl shadow-stitch-md font-sans">
        <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto" />
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">KYC Verification Required</h2>
        <p className="text-slate-505 text-sm leading-relaxed">
          Identity verification is required before you can rent or list equipment. Complete your KYC verification to unlock marketplace features.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <Link to="/" className="border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors">
            Browse Catalog
          </Link>
          <Link to="/kyc/submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-all">
            Complete KYC
          </Link>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 text-center py-12 font-sans">
        <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-xl font-semibold">
          {error || 'Booking session expired or unavailable.'}
        </div>
        <Link to="/my-bookings" className="text-blue-600 hover:text-blue-500 font-bold inline-block">
          ← Back to My Bookings
        </Link>
      </div>
    );
  }

  const rentalDays = Math.max(1, Math.round((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 3600 * 24)));
  const securityDeposit = booking.equipmentSecurityDeposit || 0;
  const totalAmount = booking.totalPrice + securityDeposit;

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto">
      {/* Back Button */}
      <Link to="/my-bookings" className="text-slate-505 hover:text-slate-900 flex items-center gap-1.5 text-sm font-bold transition-colors">
        <ArrowLeft className="h-4 w-4" /> Cancel Checkout
      </Link>

      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">Secure Checkout</h2>
        <p className="text-sm text-slate-505">Complete your payment to confirm the rental booking of your gear.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        
        {/* Left Side: Payment Form & Simulation Controls */}
        <div className="md:col-span-3 space-y-6">
          <form onSubmit={handlePay} className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-6">
            
            {/* Payment Method Selector */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="h-4.5 w-4.5 text-blue-650" /> Select Payment Method
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'MOCK_CARD', label: 'Card Payment', sub: 'Visa, Mastercard' },
                  { value: 'MOCK_UPI', label: 'UPI Network', sub: 'GPay, PhonePe, BHIM' },
                  { value: 'MOCK_NETBANKING', label: 'Net Banking', sub: 'All major banks' },
                  { value: 'MOCK_WALLET', label: 'Mobile Wallet', sub: 'Paytm, Amazon Pay' }
                ].map((method) => (
                  <label
                    key={method.value}
                    className={`border p-3.5 rounded-lg flex flex-col justify-between cursor-pointer transition-all ${
                      paymentMethod === method.value
                        ? 'border-blue-600 bg-blue-50/20 shadow-sm'
                        : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="sr-only"
                    />
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">{method.label}</span>
                      <span className="text-[10px] text-slate-455 font-semibold mt-0.5 block">{method.sub}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Mock Simulation Selector */}
            <div className="bg-slate-50 border border-slate-200/60 p-4.5 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-blue-600" /> Mock Gateway Simulator
              </h4>
              <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">
                Since this is the Placement Edition, you can simulate whether the transaction succeeds or fails to test downstream order status and notifications.
              </p>
              
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-805 cursor-pointer">
                  <input
                    type="radio"
                    name="simulateStatus"
                    value="SUCCESS"
                    checked={simulateStatus === 'SUCCESS'}
                    onChange={(e) => setSimulateStatus(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500/10 cursor-pointer"
                  />
                  Simulate SUCCESS
                </label>
                
                <label className="flex items-center gap-2 text-sm font-bold text-slate-805 cursor-pointer">
                  <input
                    type="radio"
                    name="simulateStatus"
                    value="FAILED"
                    checked={simulateStatus === 'FAILED'}
                    onChange={(e) => setSimulateStatus(e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500/10 cursor-pointer"
                  />
                  Simulate FAILED
                </label>
              </div>
            </div>

            {/* Pay Button */}
            <button
              type="submit"
              disabled={paying}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg text-base font-extrabold shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center cursor-pointer"
            >
              {paying ? (
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
              ) : (
                `Pay ₹${totalAmount.toLocaleString('en-IN')}`
              )}
            </button>

          </form>
        </div>

        {/* Right Side: Order Summary Card */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Rental Details</h3>
            
            <div className="flex gap-3">
              <div className="h-14 w-18 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                <Camera className="h-6 w-6 text-slate-350" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate leading-snug">{booking.equipmentTitle}</h4>
                <p className="text-xs text-slate-500 font-semibold truncate mt-0.5">Owner: {booking.ownerName}</p>
              </div>
            </div>

            {/* Date Details */}
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-505 font-semibold">
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-400" /> Start Date</span>
                <span className="text-slate-800 font-bold">{booking.startDate}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-505 font-semibold">
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-400" /> End Date</span>
                <span className="text-slate-800 font-bold">{booking.endDate}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-505 font-semibold">
                <span>Rental Duration</span>
                <span className="text-slate-800 font-bold">{rentalDays} Day{rentalDays > 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <div className="flex justify-between text-xs text-slate-500 font-semibold">
                <span>Daily Rental Rate</span>
                <span className="text-slate-700 font-bold">₹{booking.totalPrice / rentalDays} / day</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-semibold">
                <span>Rental Charges Subtotal</span>
                <span className="text-slate-700 font-bold">₹{booking.totalPrice.toLocaleString('en-IN')}</span>
              </div>
              
              <div className="flex justify-between text-xs text-slate-550 font-semibold bg-emerald-50/50 p-2 rounded border border-emerald-100/50">
                <div className="flex flex-col">
                  <span className="text-slate-750 font-bold flex items-center gap-1">
                    Security Deposit <Shield className="h-3 w-3 text-emerald-600" />
                  </span>
                  <span className="text-[9px] text-slate-405 font-normal">Refundable upon returning gear</span>
                </div>
                <span className="text-slate-800 font-bold">₹{securityDeposit.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Grand Total */}
            <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-extrabold">Total Payable</span>
              <span className="text-2xl font-extrabold text-blue-600">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Checkout;
