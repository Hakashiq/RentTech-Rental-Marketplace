import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ShieldAlert, Clock, AlertTriangle, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

const KYCStatus = () => {
  const { user, refreshUser } = useAuth();
  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchKyc = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/kyc/my');
      if (response.data && response.data.success) {
        const kycData = response.data.data;
        setKyc(kycData);
        if (kycData?.status === 'APPROVED' && user && !user.kycVerified && refreshUser) {
          refreshUser();
        }
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setKyc(null);
      } else {
        console.error('Failed to load KYC status:', err);
        setError('Could not retrieve identity verification status.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKyc();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">Verification Status</h2>
        <p className="text-sm text-slate-500">Manage and track your government identity verification requests</p>
      </div>

      {error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : !kyc ? (
        /* NONE: No request submitted yet */
        <div className="bg-white border border-slate-200 rounded-xl p-8 md:p-12 text-center space-y-6 shadow-stitch-sm">
          <ShieldAlert className="h-16 w-16 text-amber-500 mx-auto" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-800">Not Verified</h3>
            <p className="text-slate-500 max-w-sm mx-auto text-sm leading-relaxed">
              You must submit government documents (Aadhaar, PAN, or Passport) and a selfie photo to publish equipment listings.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/kyc/submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-blue-500/10 transition-all inline-block cursor-pointer">
              Verify Identity Details
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-stitch-sm space-y-6">
          
          {/* Card Status Indicator */}
          <div className="flex items-center space-x-4 pb-5 border-b border-slate-100">
            {kyc.status === 'APPROVED' && (
              <>
                <div className="h-12 w-12 rounded-xl bg-accent-emerald-bg border border-accent-emerald-border/60 text-accent-emerald-text flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5 leading-tight">
                    Identity Verified <CheckCircle2 className="h-4.5 w-4.5 text-accent-emerald-text" />
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">Your account is in good standing. All listing permissions unlocked.</p>
                </div>
              </>
            )}

            {kyc.status === 'PENDING' && (
              <>
                <div className="h-12 w-12 rounded-xl bg-accent-amber-bg border border-accent-amber-border/60 text-accent-amber-text flex items-center justify-center shrink-0">
                  <Clock className="h-7 w-7 animate-spin" style={{ animationDuration: '3s' }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">Under Admin Review</h3>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">We are reviewing your submission. This usually takes under 24 hours.</p>
                </div>
              </>
            )}

            {kyc.status === 'REJECTED' && (
              <>
                <div className="h-12 w-12 rounded-xl bg-accent-rose-bg border border-accent-rose-border/60 text-accent-rose-text flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-7 w-7 text-accent-rose-text" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">Verification Rejected</h3>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">There was an issue verifying your documents. Please review reasons below.</p>
                </div>
              </>
            )}
          </div>

          {/* Details list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-semibold">
            <div>
              <span className="text-xs text-slate-400 block uppercase tracking-wider mb-0.5">Document Type</span>
              <span className="font-bold text-slate-800">{kyc.documentType}</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block uppercase tracking-wider mb-0.5">Document Number</span>
              <span className="font-bold text-slate-800 font-mono">{kyc.documentNumber}</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block uppercase tracking-wider mb-0.5">Submitted On</span>
              <span className="font-bold text-slate-800">{new Date(kyc.submittedAt).toLocaleDateString()}</span>
            </div>
            {kyc.reviewedAt && (
              <div>
                <span className="text-xs text-slate-400 block uppercase tracking-wider mb-0.5">Reviewed On</span>
                <span className="font-bold text-slate-800">{new Date(kyc.reviewedAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Rejection Details & Resubmit button */}
          {kyc.status === 'REJECTED' && (
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg space-y-1">
                <span className="text-xs font-bold text-red-700 uppercase tracking-wide">Feedback from Admin:</span>
                <p className="text-sm text-slate-800">"{kyc.rejectionReason || 'No feedback explanation provided'}"</p>
              </div>

              <div className="pt-2">
                <Link to="/kyc/submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold text-sm text-center block transition-all shadow-md shadow-blue-500/10 cursor-pointer">
                  Resubmit Identity Details
                </Link>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default KYCStatus;
