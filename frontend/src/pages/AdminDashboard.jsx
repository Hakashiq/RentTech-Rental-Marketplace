import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { ShieldCheck, ShieldAlert, FileText, Check, X, AlertTriangle, Eye, ArrowLeft, Download } from 'lucide-react';

const SecureImage = ({ id, fileType }) => {
  const [src, setSrc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchSecureFile = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await client.get(`/admin/kyc/${id}/files/${fileType}`, { responseType: 'blob' });
        if (active) {
          const objectUrl = URL.createObjectURL(response.data);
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
      if (src) URL.revokeObjectURL(src);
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
        <AlertTriangle className="h-6 w-6 text-slate-350" />
        <span>Secure Document Preview Unavailable</span>
      </div>
    );
  }

  return (
    <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center h-48">
      <img src={src} alt={`${fileType} document`} className="max-h-full max-w-full object-contain" />
      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <a href={src} download={`${fileType}_kyc_${id}`} className="bg-white border border-slate-200 p-2.5 rounded-lg text-slate-800 hover:bg-slate-50 transition-colors flex items-center gap-1.5 text-xs font-bold shadow-sm">
          <Download className="h-4 w-4" /> Save File
        </a>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [statusFilter, setStatusFilter] = useState('PENDING');

  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [submittingAction, setSubmittingAction] = useState(false);

  const fetchKycRequests = async () => {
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
        alert('KYC Request Approved.');
      }
    } catch (err) {
      console.error('Approve failed:', err);
      alert('Failed to approve request.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      alert('Rejection reason is mandatory.');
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
        alert('KYC Request Rejected.');
      }
    } catch (err) {
      console.error('Reject failed:', err);
      alert('Failed to reject request.');
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">KYC Administration Dashboard</h2>
        <p className="text-sm text-slate-500">Review submitted identity documents, verify selfies, and approve/reject listings publishing rights</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-4">
        {['PENDING', 'APPROVED', 'REJECTED'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              statusFilter === st ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {st} Requests ({statusFilter === st ? requests.length : '*'})
          </button>
        ))}
      </div>

      {loading ? (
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
            <p className="text-slate-450 max-w-sm mx-auto text-sm">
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
                  </div>
                  {selectedRequest.documentBackPath && (
                    <div>
                      <span className="text-xs text-slate-400 block mb-1 font-bold">Document Back</span>
                      <SecureImage id={selectedRequest.id} fileType="back" />
                    </div>
                  )}
                  {selectedRequest.selfiePath && (
                    <div>
                      <span className="text-xs text-slate-400 block mb-1 font-bold">Selfie Verification</span>
                      <SecureImage id={selectedRequest.id} fileType="selfie" />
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
                      type="button; submit"
                      onClick={() => { setShowRejectForm(false); setRejectionReason(''); }}
                      className="w-1/2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-650 py-2 rounded-lg text-xs font-bold cursor-pointer"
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
                    <p className="text-xs text-slate-400 mt-2">Processed by {selectedRequest.reviewedByEmail}</p>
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
