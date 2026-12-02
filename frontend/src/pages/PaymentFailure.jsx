import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { XCircle, ArrowRight, RefreshCw, AlertTriangle } from 'lucide-react';

const PaymentFailure = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('paymentId');
  const navigate = useNavigate();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [simulateStatus, setSimulateStatus] = useState('SUCCESS');

  useEffect(() => {
    if (!paymentId) {
      setLoading(false);
      return;
    }

    const fetchPayment = async () => {
      try {
        const response = await client.get(`/payments/${paymentId}`);
        if (response.data && response.data.success) {
          setPayment(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load payment record:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayment();
  }, [paymentId]);

  const handleRetry = async () => {
    if (!payment || retrying) return;

    setRetrying(true);
    try {
      const response = await client.post(`/payments/${payment.id}/retry?simulateStatus=${simulateStatus}`);
      if (response.data && response.data.success) {
        const paymentRes = response.data.data;
        if (paymentRes.paymentStatus === 'SUCCESS') {
          navigate(`/payment/success?paymentId=${paymentRes.id}`);
        } else {
          // Stay or re-load failure page
          alert('Retry payment failed again.');
          window.location.reload();
        }
      }
    } catch (err) {
      console.error('Retry transaction failed:', err);
      alert(err.response?.data?.message || 'Payment retry failed. Please try again.');
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4 font-sans">
        <div className="bg-red-50 text-red-800 p-6 rounded-xl border border-red-200 font-semibold">
          Could not retrieve failed transaction details.
        </div>
        <Link to="/my-bookings" className="text-blue-600 hover:text-blue-500 font-bold block">
          Return to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-12 font-sans">
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-stitch-md text-center space-y-6">
        
        {/* Failure Header */}
        <div className="space-y-2">
          <XCircle className="h-16 w-16 text-rose-600 mx-auto" />
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Payment Failed</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
            The mock payment transaction failed or was rejected. 
          </p>
        </div>

        {/* Informative Alert */}
        <div className="bg-slate-50 border border-slate-200/60 p-4.5 rounded-xl text-left space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-800">Your Booking Remains Safe</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-semibold mt-0.5">
                Don't worry! Your booking request status remains **ACCEPTED** by the owner. No other users can steal your dates. You can retry paying now or visit later.
              </p>
            </div>
          </div>
          
          <div className="border-t border-slate-200/60 pt-3 flex justify-between items-center text-xs font-semibold text-slate-500">
            <span>Failed Reference</span>
            <span className="font-mono text-slate-800">{payment.transactionReference}</span>
          </div>
        </div>

        {/* Retry controls with simulation outcome selector */}
        <div className="bg-blue-50/20 border border-blue-100 p-4.5 rounded-xl text-left space-y-3.5">
          <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider">Retry Payment Simulator</h4>
          
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="radio"
                name="retrySimulateStatus"
                value="SUCCESS"
                checked={simulateStatus === 'SUCCESS'}
                onChange={(e) => setSimulateStatus(e.target.value)}
                className="h-3.5 w-3.5 text-blue-600 cursor-pointer"
              />
              Simulate SUCCESS
            </label>
            
            <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="radio"
                name="retrySimulateStatus"
                value="FAILED"
                checked={simulateStatus === 'FAILED'}
                onChange={(e) => setSimulateStatus(e.target.value)}
                className="h-3.5 w-3.5 text-blue-600 cursor-pointer"
              />
              Simulate FAILED
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/my-bookings"
            className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center transition-all"
          >
            Go to My Bookings
          </Link>
          
          <button
            onClick={handleRetry}
            disabled={retrying}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {retrying ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <RefreshCw className="h-4.5 w-4.5" /> Retry Payment
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default PaymentFailure;
