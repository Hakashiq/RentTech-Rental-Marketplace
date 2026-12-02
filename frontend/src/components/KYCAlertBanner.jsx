import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Clock, ShieldAlert } from 'lucide-react';

const KYCAlertBanner = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const [kycStatus, setKycStatus] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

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
          if (kyc.status === 'APPROVED' && !user.kycVerified && refreshUser) {
            refreshUser();
          }
        } else {
          setKycStatus('NONE');
        }
      } catch (error) {
        if (error.response?.status === 404) {
          setKycStatus('NONE');
        } else {
          console.error('Failed to load KYC status banner information:', error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchKycStatus();
  }, [user, location.pathname]);

  if (!user || isAdmin || isKycPage || loading) return null;
  if (kycStatus === 'APPROVED') return null;

  return (
    <div className="mb-6 rounded-xl overflow-hidden border shadow-stitch-sm">
      {/* CASE 1: No KYC submitted (Light Blue Info Alert) */}
      {kycStatus === 'NONE' && (
        <div className="bg-blue-50 border-blue-200 text-blue-800 p-4.5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <AlertTriangle className="h-5 w-5 shrink-0" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Identity Verification Required</p>
              <p className="text-sm text-slate-500 mt-0.5">Please complete identity validation to list equipment assets.</p>
            </div>
          </div>
          <Link to="/kyc/submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-colors">
            Get Verified
          </Link>
        </div>
      )}

      {/* CASE 2: KYC is Pending (Stitch Amber Warning Alert) */}
      {kycStatus === 'PENDING' && (
        <div className="bg-amber-50 border-amber-200 text-amber-800 p-4.5 flex items-center space-x-3.5">
          <div className="p-2 bg-amber-100 rounded-lg text-amber-600 animate-pulse">
            <Clock className="h-5 w-5 shrink-0" />
          </div>
          <div>
            <p className="font-bold text-slate-900">Identity Review in Progress</p>
            <p className="text-sm text-slate-500 mt-0.5">An admin is verifying your documents. You can list gear once verified.</p>
          </div>
        </div>
      )}

      {/* CASE 3: KYC is Rejected (Stitch Rose Error Alert) */}
      {kycStatus === 'REJECTED' && (
        <div className="bg-red-50 border-red-200 text-red-800 p-4.5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-2 bg-red-100 rounded-lg text-red-600">
              <ShieldAlert className="h-5 w-5 shrink-0" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Verification Rejected</p>
              <p className="text-sm text-slate-500 mt-0.5">
                Feedback: <span className="font-bold text-red-700">"{rejectionReason || 'Details unclear'}"</span>.
              </p>
            </div>
          </div>
          <Link to="/kyc/submit" className="bg-red-600 hover:bg-red-700 text-white px-4.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-red-600/10 transition-colors">
            Resubmit ID
          </Link>
        </div>
      )}
    </div>
  );
};

export default KYCAlertBanner;
