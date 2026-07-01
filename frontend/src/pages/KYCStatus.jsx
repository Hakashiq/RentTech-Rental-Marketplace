import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { ShieldCheck, ShieldAlert, Clock, AlertTriangle, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

const KYCStatus = () => {
  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchKyc = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/kyc/my');
      if (response.data && response.data.success) {
        setKyc(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load KYC status:', err);
      setError('Could not retrieve identity verification status.');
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
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-white font-heading">Verification Status</h2>
        <p className="text-sm text-slate-500">Manage and track your government identity verification requests</p>
      </div>

      {error ? (
        <div className="bg-rose-950/20 border border-rose-800/40 text-rose-300 p-4 rounded-lg text-center">
          {error}
        </div>
      ) : !kyc ? (
        /* NONE: No request submitted yet */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12 text-center space-y-6 shadow-md">
          <ShieldAlert className="h-16 w-16 text-amber-500 mx-auto" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Not Verified</h3>
            <p className="text-slate-400 max-w-sm mx-auto text-sm">
              You must submit government documents (Aadhaar, PAN, or Passport) and a selfie photo to publish equipment listings.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/kyc/submit" className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-lg font-semibold shadow-lg shadow-violet-500/25 transition-all inline-block">
              Verify Identity Details
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-md space-y-6">
          
          {/* Card Status Indicator */}
          <div className="flex items-center space-x-4 pb-4 border-b border-slate-800/80">
            {kyc.status === 'APPROVED' && (
              <>
                <div className="h-12 w-12 rounded-xl bg-emerald-950/40 border border-emerald-800/30 text-emerald-400 flex items-center justify-center shrink-0 animate-pulse">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                    Identity Verified <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                  </h3>
                  <p className="text-xs text-slate-500">Your account is in good standing. All listing permissions unlocked.</p>
                </div>
              </>
            )}

            {kyc.status === 'PENDING' && (
              <>
                <div className="h-12 w-12 rounded-xl bg-blue-950/40 border border-blue-800/30 text-blue-400 flex items-center justify-center shrink-0">
                  <Clock className="h-7 w-7 animate-spin" style={{ animationDuration: '3s' }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Under Admin Review</h3>
                  <p className="text-xs text-slate-500">We are reviewing your submission. This usually takes under 24 hours.</p>
                </div>
              </>
            )}

            {kyc.status === 'REJECTED' && (
              <>
                <div className="h-12 w-12 rounded-xl bg-rose-950/40 border border-rose-800/30 text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-7 w-7 text-rose-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Verification Rejected</h3>
                  <p className="text-xs text-slate-500">There was an issue verifying your documents. Please review reasons below.</p>
                </div>
              </>
            )}
          </div>

          {/* Details list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block uppercase tracking-wider">Document Type</span>
              <span className="font-semibold text-slate-200">{kyc.documentType}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block uppercase tracking-wider">Document Number</span>
              <span className="font-semibold text-slate-200">{kyc.documentNumber}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block uppercase tracking-wider">Submitted On</span>
              <span className="font-semibold text-slate-200">{new Date(kyc.submittedAt).toLocaleDateString()}</span>
            </div>
            {kyc.reviewedAt && (
              <div>
                <span className="text-xs text-slate-500 block uppercase tracking-wider">Reviewed On</span>
                <span className="font-semibold text-slate-200">{new Date(kyc.reviewedAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Rejection Details & Resubmit button */}
          {kyc.status === 'REJECTED' && (
            <div className="border-t border-slate-800/80 pt-6 space-y-4">
              <div className="bg-rose-950/20 border border-rose-800/30 p-4 rounded-xl space-y-1">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wide">Feedback from Admin:</span>
                <p className="text-sm text-slate-300">"{kyc.rejectionReason || 'No feedback explanation provided'}"</p>
              </div>

              <div className="pt-2">
                <Link to="/kyc/submit" className="w-full bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-lg font-semibold text-sm text-center block transition-all">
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
