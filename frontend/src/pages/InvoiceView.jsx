import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { FileText, ArrowLeft, Printer, Shield, CheckCircle2 } from 'lucide-react';

const InvoiceView = () => {
  const { bookingId } = useParams();
  
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingId) return;

    const fetchInvoice = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await client.get(`/payments/invoice/${bookingId}`);
        if (response.data && response.data.success) {
          setInvoice(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load invoice:', err);
        setError('Invoice is not generated yet or you are not authorized to view it.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [bookingId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4 font-sans print:hidden">
        <div className="bg-red-50 text-red-800 p-6 rounded-xl border border-red-200 font-semibold">
          {error || 'Could not load invoice data.'}
        </div>
        <Link to="/my-bookings" className="text-blue-600 hover:text-blue-500 font-bold block">
          Return to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 font-sans space-y-6">
      
      {/* Top Header Actions (hidden during print) */}
      <div className="flex justify-between items-center print:hidden">
        <Link to="/my-bookings" className="text-slate-505 hover:text-slate-900 flex items-center gap-1.5 text-sm font-bold transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to My Bookings
        </Link>

        <button
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="h-4.5 w-4.5" /> Print Invoice
        </button>
      </div>

      {/* Invoice Sheet */}
      <div className="bg-white border border-slate-250 rounded-xl p-8 md:p-12 shadow-stitch-md space-y-8 relative overflow-hidden print:border-none print:shadow-none print:p-0">
        
        {/* Paid Stamp Seal */}
        <div className="absolute right-8 top-8 md:right-12 md:top-12 border-4 border-emerald-500 text-emerald-500 font-black uppercase text-sm tracking-widest px-3 py-1 rounded rotate-12 flex items-center gap-1">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> Paid
        </div>

        {/* Brand Invoice Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-6 gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-blue-600 tracking-tight">RentTech Marketplace</h1>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tax Invoice / Bill of Supply</p>
          </div>
          <div className="text-left sm:text-right text-xs font-semibold text-slate-505">
            <p>Invoice No: <strong className="text-slate-900 font-bold">{invoice.invoiceNumber}</strong></p>
            <p className="mt-1">Date: <strong className="text-slate-700">{new Date(invoice.paymentDate).toLocaleDateString()}</strong></p>
            <p>Booking ID: <strong className="text-slate-700">#{invoice.bookingId}</strong></p>
          </div>
        </div>

        {/* Addresses Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-sm">
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Service Provider (Owner)</span>
            <div className="font-semibold text-slate-800 space-y-0.5">
              <p className="text-sm font-extrabold text-slate-900">{invoice.ownerName}</p>
              <p className="text-xs">{invoice.ownerEmail}</p>
              <p className="text-xs text-slate-450 font-normal">Coimbatore, Tamil Nadu, India</p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Billed To (Renter)</span>
            <div className="font-semibold text-slate-800 space-y-0.5">
              <p className="text-sm font-extrabold text-slate-900">{invoice.renterName}</p>
              <p className="text-xs">{invoice.renterEmail}</p>
              <p className="text-xs text-slate-450 font-normal">Coimbatore, Tamil Nadu, India</p>
            </div>
          </div>
        </div>

        {/* Item Table */}
        <div className="border border-slate-200 rounded-lg overflow-hidden mt-4">
          <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700 font-semibold">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-3 text-left">Description</th>
                <th scope="col" className="px-6 py-3 text-right">Rent subtotal</th>
                <th scope="col" className="px-6 py-3 text-right">Security Deposit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50/30">
                <td className="px-6 py-4">
                  <div>
                    <p className="text-slate-900 font-bold">{invoice.equipmentTitle}</p>
                    <p className="text-[11px] text-slate-450 font-normal mt-0.5">Peer-to-peer technology rental booking</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-right text-slate-800 font-bold">
                  ₹{invoice.rentalAmount.toLocaleString('en-IN')}
                </td>
                <td className="px-6 py-4 text-right text-slate-800 font-bold">
                  ₹{invoice.securityDeposit.toLocaleString('en-IN')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary Totals */}
        <div className="flex justify-end pt-4">
          <div className="w-full sm:w-64 space-y-2 text-xs font-semibold text-slate-505">
            <div className="flex justify-between">
              <span>Rental Charge subtotal</span>
              <span className="text-slate-800 font-bold">₹{invoice.rentalAmount.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between items-center bg-emerald-50/50 p-2 rounded border border-emerald-100/50">
              <span className="text-emerald-805 font-bold flex items-center gap-1">
                Refundable Deposit <Shield className="h-3 w-3 text-emerald-600" />
              </span>
              <span className="text-slate-800 font-bold">₹{invoice.securityDeposit.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between items-baseline pt-3 border-t border-slate-200 text-sm">
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[10px]">Total Paid</span>
              <span className="text-lg font-extrabold text-blue-600">₹{invoice.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="border-t border-slate-100 pt-6 text-center text-[10px] text-slate-400 leading-relaxed font-semibold">
          <p>This is a computer-generated tax invoice issued on behalf of the service provider.</p>
          <p className="mt-0.5">Thank you for supporting sustainable technology sharing on RentTech!</p>
        </div>

      </div>
    </div>
  );
};

export default InvoiceView;
