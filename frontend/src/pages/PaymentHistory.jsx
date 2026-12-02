import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { CreditCard, FileText, Shield, ArrowRight, DollarSign } from 'lucide-react';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPayments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/payments/my');
      if (response.data && response.data.success) {
        setPayments(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch payment history:', err);
      setError('Could not retrieve payment transaction logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">Payment History</h2>
        <p className="text-sm text-slate-500">Review your past technology equipment rental payments and security deposit refunds.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm">
          <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-1">No payment transactions</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm">
            Once you make payments to rent equipment listings on the platform, your transaction receipt logs will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-stitch-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-xs font-bold border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">Transaction Date</th>
                  <th scope="col" className="px-6 py-4 text-left">Transaction Reference</th>
                  <th scope="col" className="px-6 py-4 text-left">Billing Charges</th>
                  <th scope="col" className="px-6 py-4 text-left">Payment Method</th>
                  <th scope="col" className="px-6 py-4 text-left">Status</th>
                  <th scope="col" className="px-6 py-4 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 text-sm text-slate-700 font-semibold">
                {payments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-normal">
                      {new Date(pay.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p className="font-mono text-slate-900 font-bold">{pay.transactionReference}</p>
                        <p className="text-[10px] text-slate-400 font-normal mt-0.5">Booking ID: #{pay.bookingId}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p className="text-slate-900 font-extrabold">₹{pay.grandTotal.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-slate-500 font-normal mt-0.5">
                          Rent: ₹{pay.rentalAmount.toLocaleString('en-IN')} | Dep: ₹{pay.securityDeposit.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-normal">
                      {pay.paymentMethod.replace('MOCK_', '')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide border ${
                        pay.paymentStatus === 'SUCCESS' ? 'bg-accent-emerald-bg text-accent-emerald-text border-accent-emerald-border/60' :
                        pay.paymentStatus === 'REFUNDED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-accent-rose-bg text-accent-rose-text border-accent-rose-border/60'
                      }`}>
                        {pay.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {(pay.paymentStatus === 'SUCCESS' || pay.paymentStatus === 'REFUNDED') ? (
                        <Link
                          to={`/invoice/${pay.bookingId}`}
                          className="bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                        >
                          <FileText className="h-3.5 w-3.5" /> Invoice
                        </Link>
                      ) : (
                        <Link
                          to={`/payment/failure?paymentId=${pay.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                        >
                          Retry <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentHistory;
