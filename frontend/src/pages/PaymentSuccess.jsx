import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import client from '../api/client';
import { CheckCircle2, Shield, ArrowRight, FileText, Calendar } from 'lucide-react';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('paymentId');

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);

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
        console.error('Failed to fetch payment details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayment();
  }, [paymentId]);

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
          Could not retrieve completed transaction receipt.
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
        
        {/* Success Header */}
        <div className="space-y-2">
          <CheckCircle2 className="h-16 w-16 text-emerald-600 mx-auto" />
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Payment Successful!</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
            Your technology gear booking request is now **CONFIRMED** and reserved for your selected dates.
          </p>
        </div>

        {/* Transaction Summary Info */}
        <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4.5 text-left text-xs font-semibold space-y-3.5">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
            <span className="text-slate-500 uppercase tracking-wider font-extrabold">Transaction Reference</span>
            <span className="font-mono text-slate-900 font-bold">{payment.transactionReference}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Invoice Number</span>
            <span className="text-slate-800 font-bold">{payment.invoiceNumber}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Rental Total (Paid)</span>
            <span className="text-slate-800 font-bold">₹{payment.rentalAmount.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between bg-emerald-50/40 p-2 rounded border border-emerald-100/50">
            <span className="text-emerald-800 flex items-center gap-1 font-bold">
              Refundable Security Deposit <Shield className="h-3 w-3 text-emerald-600" />
            </span>
            <span className="text-slate-800 font-bold">₹{payment.securityDeposit.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between items-baseline pt-2 border-t border-slate-200/60">
            <span className="text-slate-500 font-bold uppercase tracking-wider">Total Charged</span>
            <span className="text-base font-extrabold text-blue-600">₹{payment.grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to={`/invoice/${payment.bookingId}`}
            className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-all"
          >
            <FileText className="h-4.5 w-4.5 text-slate-500" /> View Invoice
          </Link>
          
          <Link
            to="/my-bookings"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all"
          >
            Go to My Bookings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PaymentSuccess;
