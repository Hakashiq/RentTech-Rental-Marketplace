import React, { useState, useEffect } from 'react';
import client from '../api/client';
import ReviewCard from '../components/ReviewCard';
import { useToast } from '../context/ToastContext';
import AdminUserMonitoring from './AdminUserMonitoring';
import UserInvestigation from './UserInvestigation';
import AdminEmailCenter from './AdminEmailCenter';
import { ShieldCheck, ShieldAlert, FileText, Check, X, AlertTriangle, Eye, ArrowLeft, Download, Trash2, Search, CreditCard, DollarSign } from 'lucide-react';

const SecureImage = ({ id, fileType }) => {
  const [src, setSrc] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = null;
    const fetchSecureFile = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await client.get(`/admin/kyc/${id}/files/${fileType}`, { responseType: 'blob' });
        if (active) {
          objectUrl = URL.createObjectURL(response.data);
          setIsPdf(response.data?.type === 'application/pdf');
          setSrc(objectUrl);
        }
      } catch (err) {
        console.error('Failed to load secure file:', err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSecureFile();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, fileType]);

  if (loading) {
    return (
      <div className="h-48 bg-slate-50 flex items-center justify-center border border-slate-200 rounded-lg">
        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !src) {
    return (
      <div className="h-48 bg-slate-50 flex flex-col items-center justify-center border border-slate-200 rounded-lg text-slate-400 text-xs gap-1.5 p-4">
        <AlertTriangle className="h-6 w-6 text-slate-300" />
        <span>Secure Document Preview Unavailable</span>
      </div>
    );
  }

  return (
    <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center h-48">
      {isPdf ? (
        <div className="flex flex-col items-center justify-center gap-2 text-slate-600 p-4">
          <FileText className="h-10 w-10 text-blue-600" />
          <span className="text-xs font-bold">PDF Document</span>
          <a href={src} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline font-bold">
            Open PDF
          </a>
        </div>
      ) : (
        <img src={src} alt={`${fileType} document`} className="max-h-full max-w-full object-contain" />
      )}
      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
        <a href={src} download={`${fileType}_kyc_${id}`} className="bg-white border border-slate-200 p-2.5 rounded-lg text-slate-800 hover:bg-slate-50 transition-colors flex items-center gap-1.5 text-xs font-bold shadow-sm">
          <Download className="h-4 w-4" /> Save File
        </a>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [statusFilter, setStatusFilter] = useState('PENDING'); // PENDING, APPROVED, REJECTED, MODERATION
  const [selectedInvestigateUserId, setSelectedInvestigateUserId] = useState(null);

  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [submittingAction, setSubmittingAction] = useState(false);

  // Moderation Search state
  const [modSearchType, setModSearchType] = useState('USER'); // USER, EQUIPMENT
  const [modSearchId, setModSearchId] = useState('');
  const [moderationReviews, setModerationReviews] = useState([]);
  const [modLoading, setModLoading] = useState(false);
  const [modError, setModError] = useState('');

  // Payments log states
  const [allPayments, setAllPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [paymentsError, setPaymentsError] = useState('');

  const fetchAllPayments = async () => {
    setLoadingPayments(true);
    setPaymentsError('');
    try {
      const response = await client.get('/admin/payments');
      if (response.data && response.data.success) {
        setAllPayments(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load admin payments:', err);
      setPaymentsError('Failed to retrieve system payments log.');
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleRefundDeposit = async (paymentId) => {
    if (!window.confirm('Are you sure you want to refund the security deposit for this payment?')) return;
    try {
      const response = await client.post(`/payments/${paymentId}/refund-deposit`);
      if (response.data && response.data.success) {
        showToast('Security deposit refunded successfully!', 'success');
        fetchAllPayments();
      }
    } catch (err) {
      console.error('Failed to refund security deposit:', err);
      showToast(err.response?.data?.message || 'Refund failed.', 'error');
    }
  };

  const fetchKycRequests = async () => {
    if (!['PENDING', 'APPROVED', 'REJECTED'].includes(statusFilter)) return;
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/admin/kyc', {
        params: { status: statusFilter }
      });
      if (response.data && response.data.success) {
        setRequests(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load admin queue:', err);
      setError('Could not retrieve identity verification queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKycRequests();
    setSelectedRequest(null);
    setShowRejectForm(false);
  }, [statusFilter]);

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to APPROVE this user? This will unlock their listing and upload rights immediately.')) return;
    setSubmittingAction(true);
    try {
      const response = await client.put(`/admin/kyc/${id}/approve`);
      if (response.data && response.data.success) {
        setRequests(requests.filter(r => r.id !== id));
        setSelectedRequest(null);
        showToast('KYC Request Approved.', 'success');
      }
    } catch (err) {
      console.error('Approve failed:', err);
      showToast('Failed to approve request.', 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      showToast('Rejection reason is mandatory.', 'warning');
      return;
    }

    setSubmittingAction(true);
    try {
      const response = await client.put(`/admin/kyc/${selectedRequest.id}/reject`, {
        rejectionReason: rejectionReason
      });
      if (response.data && response.data.success) {
        setRequests(requests.filter(r => r.id !== selectedRequest.id));
        setSelectedRequest(null);
        setShowRejectForm(false);
        setRejectionReason('');
        showToast('KYC Request Rejected.', 'success');
      }
    } catch (err) {
      console.error('Reject failed:', err);
      showToast('Failed to reject request.', 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Moderation review loaders
  const handleLoadReviews = async (e) => {
    e.preventDefault();
    if (!modSearchId.trim()) return;

    setModLoading(true);
    setModError('');
    setModerationReviews([]);

    try {
      const endpoint = modSearchType === 'USER' 
        ? `/reviews/user/${modSearchId.trim()}` 
        : `/reviews/equipment/${modSearchId.trim()}`;
      
      const response = await client.get(endpoint);
      if (response.data && response.data.success) {
        setModerationReviews(response.data.data || []);
        if ((response.data.data || []).length === 0) {
          setModError('No reviews found for this target ID.');
        }
      }
    } catch (err) {
      console.error('Failed to load reviews for moderation:', err);
      setModError('Failed to load reviews. Verify if the target ID is valid.');
    } finally {
      setModLoading(false);
    }
  };

  const handleAdminDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to permanently DELETE this review? This action is irreversible.')) return;
    try {
      const response = await client.delete(`/admin/reviews/${reviewId}`);
      if (response.data && response.data.success) {
        setModerationReviews(moderationReviews.filter(rev => rev.id !== reviewId));
        showToast('Review deleted successfully by admin.', 'success');
      }
    } catch (err) {
      console.error('Failed to delete review:', err);
      showToast('Failed to delete review.', 'error');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">KYC & Reviews Administration</h2>
        <p className="text-sm text-slate-500">Review identity documents and moderate review ratings across the platform</p>
      </div>

      {/* Production Features System Stats Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200/85 rounded-2xl p-5 shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Nearby Location Engine</span>
          <p className="text-base font-extrabold text-blue-600 mt-1">Haversine SQL</p>
          <span className="text-[10.5px] text-slate-500 font-semibold block mt-0.5">High-Precision Distance Mapping</span>
        </div>
        <div className="border-t md:border-t-0 md:border-l border-slate-200/80 pt-3 md:pt-0 md:pl-4">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Booking Concurrency Protection</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 border border-emerald-100 rounded-md font-bold uppercase tracking-wider">Pessimistic Write Lock</span>
          </div>
          <span className="text-[10.5px] text-slate-500 font-semibold block mt-1">Optimistic Version Checks Mapped</span>
        </div>
        <div className="border-t md:border-t-0 md:border-l border-slate-200/80 pt-3 md:pt-0 md:pl-4">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Secure KYC Repository</span>
          <p className="text-base font-extrabold text-slate-800 mt-1">Partitioned Storage</p>
          <span className="text-[10.5px] text-slate-500 font-semibold block mt-0.5">UUID-obfuscated & Admin-gated</span>
        </div>
        <div className="border-t md:border-t-0 md:border-l border-slate-200/80 pt-3 md:pt-0 md:pl-4">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">System State Health</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            <p className="text-sm font-extrabold text-slate-800">Operational</p>
          </div>
          <span className="text-[10.5px] text-slate-500 font-semibold block mt-1">REST & STOMP Channels Online</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-205 space-x-4">
        {['PENDING', 'APPROVED', 'REJECTED'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              statusFilter === st ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {st} KYC ({statusFilter === st ? requests.length : '*'})
          </button>
        ))}
        <button
          onClick={() => setStatusFilter('MODERATION')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            statusFilter === 'MODERATION' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Reviews Moderation
        </button>
        <button
          onClick={() => { setStatusFilter('PAYMENTS'); fetchAllPayments(); }}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            statusFilter === 'PAYMENTS' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Payments List
        </button>
        <button
          onClick={() => { setStatusFilter('MONITORING'); setSelectedInvestigateUserId(null); }}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            statusFilter === 'MONITORING' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          User Monitoring
        </button>
        <button
          onClick={() => setStatusFilter('EMAILS')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            statusFilter === 'EMAILS' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Email Logs
        </button>
      </div>

      {statusFilter === 'EMAILS' ? (
        <AdminEmailCenter />
      ) : statusFilter === 'MONITORING' ? (
        selectedInvestigateUserId ? (
          <UserInvestigation
            userId={selectedInvestigateUserId}
            onBack={() => setSelectedInvestigateUserId(null)}
            showToast={showToast}
          />
        ) : (
          <AdminUserMonitoring
            onInvestigate={(id) => setSelectedInvestigateUserId(id)}
            showToast={showToast}
          />
        )
      ) : statusFilter === 'PAYMENTS' ? (
        /* PAYMENTS LIST VIEW */
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">All Platform Payments Log</h3>
            
            {loadingPayments ? (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
              </div>
            ) : paymentsError ? (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
                {paymentsError}
              </div>
            ) : allPayments.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm font-semibold">
                No payments recorded on the platform yet.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700 font-semibold">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left">Reference / Invoice</th>
                      <th scope="col" className="px-6 py-3 text-left">Payer</th>
                      <th scope="col" className="px-6 py-3 text-left">Grand Total</th>
                      <th scope="col" className="px-6 py-3 text-left">Status</th>
                      <th scope="col" className="px-6 py-3 text-left">Booking Status</th>
                      <th scope="col" className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allPayments.map((pay) => (
                      <tr key={pay.id} className="hover:bg-slate-50/30">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-mono text-slate-900 font-bold">{pay.transactionReference}</p>
                            <p className="text-[10px] text-slate-400 font-normal mt-0.5">{pay.invoiceNumber}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-normal text-slate-700">
                          {pay.payerEmail}
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-slate-900 font-bold">₹{pay.grandTotal.toLocaleString('en-IN')}</p>
                            <p className="text-[10px] text-slate-500 font-normal mt-0.5">Rent: ₹{pay.rentalAmount.toLocaleString('en-IN')} | Dep: ₹{pay.securityDeposit.toLocaleString('en-IN')}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
                            pay.paymentStatus === 'SUCCESS' ? 'bg-accent-emerald-bg text-accent-emerald-text border-accent-emerald-border/60' :
                            pay.paymentStatus === 'REFUNDED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-accent-rose-bg text-accent-rose-text border-accent-rose-border/60'
                          }`}>
                            {pay.paymentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-slate-500 font-semibold">{pay.bookingStatus}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {pay.paymentStatus === 'SUCCESS' && pay.bookingStatus === 'COMPLETED' ? (
                            <button
                              onClick={() => handleRefundDeposit(pay.id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-blue-500/10 transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <DollarSign className="h-3.5 w-3.5" /> Refund Deposit
                            </button>
                          ) : pay.paymentStatus === 'REFUNDED' ? (
                            <span className="text-[10px] text-emerald-600 font-bold">Deposit Refunded</span>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-normal">No actions</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : statusFilter === 'MODERATION' ? (
        /* REVIEWS MODERATION VIEW */
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm">
            <form onSubmit={handleLoadReviews} className="flex flex-col sm:flex-row gap-4 items-end max-w-2xl">
              <div className="w-full sm:w-1/3">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Search By</label>
                <select
                  value={modSearchType}
                  onChange={(e) => setModSearchType(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-900 block w-full px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  <option value="USER">User ID</option>
                  <option value="EQUIPMENT">Equipment ID</option>
                </select>
              </div>

              <div className="w-full sm:w-1/2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Target ID</label>
                <input
                  type="number"
                  value={modSearchId}
                  onChange={(e) => setModSearchId(e.target.value)}
                  required
                  placeholder="Enter numerical ID"
                  className="bg-slate-50 border border-slate-200 text-slate-900 block w-full px-3 py-2 rounded-lg text-sm font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={modLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Search className="h-4.5 w-4.5" /> Search Reviews
              </button>
            </form>
          </div>

          {modLoading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : modError ? (
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-xl text-center text-slate-500 text-sm font-semibold">
              {modError}
            </div>
          ) : moderationReviews.length > 0 ? (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Matching Review Comments ({moderationReviews.length})</h3>
              <div className="grid grid-cols-1 gap-4">
                {moderationReviews.map((rev) => (
                  <ReviewCard
                    key={rev.id}
                    review={rev}
                    isAdmin={true}
                    onAdminDelete={handleAdminDeleteReview}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : loading ? (
        /* KYC LOADER */
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : !selectedRequest ? (
        
        /* LIST QUEUE VIEW */
        requests.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm">
            <ShieldCheck className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800 mb-1">Queue is empty</h3>
            <p className="text-slate-500 max-w-sm mx-auto text-sm">
              There are currently no verification requests matching status "{statusFilter}".
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-stitch-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-xs font-bold border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left">User</th>
                    <th scope="col" className="px-6 py-4 text-left">Document Type</th>
                    <th scope="col" className="px-6 py-4 text-left">Document Number</th>
                    <th scope="col" className="px-6 py-4 text-left">Submitted On</th>
                    <th scope="col" className="px-6 py-4 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 text-sm text-slate-700 font-semibold">
                  {requests.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-slate-900 font-bold">{r.userFullName}</p>
                          <p className="text-xs text-slate-400 font-normal">{r.userEmail}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-500 font-medium">{r.documentType}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-800">
                        {r.documentNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-normal">
                        {new Date(r.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button
                          onClick={() => setSelectedRequest(r)}
                          className="bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                        >
                          <Eye className="h-3.5 w-3.5" /> Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        
        /* DETAILED INSPECTION VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-6">
              
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-slate-700 flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Queue List
              </button>
              
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Review Submission #{selectedRequest.id}</h3>
                <p className="text-xs text-slate-500 mt-1">Submitted on {new Date(selectedRequest.submittedAt).toLocaleString()}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-slate-100 pt-5 font-semibold">
                <div>
                  <span className="text-xs text-slate-400 block uppercase">Applicant Name</span>
                  <span className="font-bold text-slate-800">{selectedRequest.userFullName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Applicant Email</span>
                  <span className="font-bold text-slate-800">{selectedRequest.userEmail}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block uppercase">Document ID Type</span>
                  <span className="font-bold text-slate-800">{selectedRequest.documentType}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Document ID Number</span>
                  <span className="font-bold text-slate-800 font-mono">{selectedRequest.documentNumber}</span>
                </div>
              </div>

              {/* Secure Previews */}
              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5 text-sm">
                  <FileText className="h-4 w-4 text-blue-600" /> Documents & Selfies Previews
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-xs text-slate-400 block mb-1 font-bold">Document Front</span>
                    <SecureImage id={selectedRequest.id} fileType="front" />
                    {selectedRequest.documentFrontOriginalName && (
                      <p className="text-[10px] text-slate-500 font-semibold mt-1 truncate" title={selectedRequest.documentFrontOriginalName}>
                        Original: {selectedRequest.documentFrontOriginalName}
                      </p>
                    )}
                  </div>
                  {selectedRequest.documentBackPath && (
                    <div>
                      <span className="text-xs text-slate-400 block mb-1 font-bold">Document Back</span>
                      <SecureImage id={selectedRequest.id} fileType="back" />
                      {selectedRequest.documentBackOriginalName && (
                        <p className="text-[10px] text-slate-500 font-semibold mt-1 truncate" title={selectedRequest.documentBackOriginalName}>
                          Original: {selectedRequest.documentBackOriginalName}
                        </p>
                      )}
                    </div>
                  )}
                  {selectedRequest.selfiePath && (
                    <div>
                      <span className="text-xs text-slate-400 block mb-1 font-bold">Selfie Verification</span>
                      <SecureImage id={selectedRequest.id} fileType="selfie" />
                      {selectedRequest.selfieOriginalName && (
                        <p className="text-[10px] text-slate-500 font-semibold mt-1 truncate" title={selectedRequest.selfieOriginalName}>
                          Original: {selectedRequest.selfieOriginalName}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Action Verdict Panel */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-sm">Verification Verdict</h4>
              
              {selectedRequest.status === 'PENDING' && !showRejectForm && (
                <div className="space-y-3">
                  <button
                    onClick={() => handleApprove(selectedRequest.id)}
                    disabled={submittingAction}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="h-4.5 w-4.5" /> Approve Verification
                  </button>
                  
                  <button
                    onClick={() => setShowRejectForm(true)}
                    disabled={submittingAction}
                    className="w-full bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-200 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" /> Reject Verification
                  </button>
                </div>
              )}

              {showRejectForm && (
                <form onSubmit={handleRejectSubmit} className="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-red-600 uppercase tracking-wide mb-1.5">Rejection Reason (Mandatory)</label>
                    <textarea
                      rows={4}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      required
                      placeholder="Explain why the request is rejected (e.g. selfie blurry, wrong card number)..."
                      className="bg-slate-50 border border-slate-200 text-slate-900 block w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-4 focus:ring-red-500/10 focus:border-red-500 text-sm placeholder-slate-400 font-medium"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setShowRejectForm(false); setRejectionReason(''); }}
                      className="w-1/2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 py-2 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingAction}
                      className="w-1/2 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-xs font-bold disabled:opacity-50 cursor-pointer shadow-sm"
                    >
                      Submit Reject
                    </button>
                  </div>
                </form>
              )}

              {selectedRequest.status !== 'PENDING' && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-center text-sm font-semibold">
                  <p className="font-bold text-slate-700">Request status is {selectedRequest.status}</p>
                  {selectedRequest.rejectionReason && (
                    <p className="text-xs text-red-600 mt-1.5 font-bold">Reason: "{selectedRequest.rejectionReason}"</p>
                  )}
                  {selectedRequest.reviewedByEmail && (
                    <p className="text-xs text-slate-500 mt-2">Processed by {selectedRequest.reviewedByEmail}</p>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
