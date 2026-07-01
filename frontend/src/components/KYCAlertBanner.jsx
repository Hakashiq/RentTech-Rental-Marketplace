import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Clock, ShieldAlert } from 'lucide-react';

const KYCAlertBanner = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [kycStatus, setKycStatus] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  // Do not show for guests or admin users, or on the actual KYC submission page
  const isKycPage = location.pathname.startsWith('/kyc');
  const isAdmin = user?.role === 'ROLE_ADMIN';

  useEffect(() => {
    if (!user || isAdmin || isKycPage) return;

    const fetchKycStatus = async () => {
      setLoading(true);
      try {
        const response = await client.get('/kyc/my');
        if (response.data && response.data.success && response.data.data) {
          const kyc = response.data.data;
          setKycStatus(kyc.status);
          setRejectionReason(kyc.rejectionReason);
        } else {
          setKycStatus('NONE');
        }
      } catch (error) {
        console.error('Failed to load KYC status banner information:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchKycStatus();
  }, [user, location.pathname]);

  if (!user || isAdmin || isKycPage || loading) return null;
  if (kycStatus === 'APPROVED') return null;

  return (
    <div className="mb-6 rounded-lg overflow-hidden border">
      {/* CASE 1: No KYC submitted */}
      {kycStatus === 'NONE' && (
        <div className="bg-amber-950/20 border-amber-800/40 text-amber-300 p-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
            <div>
              <p className="font-semibold">Verify Your Identity</p>
              <p className="text-sm text-slate-400">You must complete KYC verification before you can list your equipment or upload images.</p>
            </div>
          </div>
          <Link to="/kyc/submit" className="bg-amber-600 hover:bg-amber-500 text-slate-950 px-4 py-2 rounded-md text-sm font-semibold shadow-md shadow-amber-600/10 transition-colors">
            Get Verified
          </Link>
        </div>
      )}

      {/* CASE 2: KYC is Pending */}
      {kycStatus === 'PENDING' && (
        <div className="bg-blue-950/20 border-blue-800/40 text-blue-300 p-4 flex items-center space-x-3">
          <Clock className="h-5 w-5 text-blue-400 shrink-0 animate-pulse" />
          <div>
            <p className="font-semibold">KYC Verification Pending</p>
            <p className="text-sm text-slate-400">An administrator is currently reviewing your identity files. You will be able to manage equipment listings once approved.</p>
          </div>
        </div>
      )}

      {/* CASE 3: KYC is Rejected */}
      {kycStatus === 'REJECTED' && (
        <div className="bg-rose-950/20 border-rose-800/40 text-rose-300 p-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3">
            <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
            <div>
              <p className="font-semibold text-rose-400">KYC Verification Rejected</p>
              <p className="text-sm text-slate-400">
                Reason: <span className="font-medium text-rose-300">"{rejectionReason || 'No reason provided by reviewer'}"</span>.
              </p>
            </div>
          </div>
          <Link to="/kyc/submit" className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-md text-sm font-semibold shadow-md shadow-rose-600/10 transition-colors">
            Resubmit Documents
          </Link>
        </div>
      )}
    </div>
  );
};

export default KYCAlertBanner;
