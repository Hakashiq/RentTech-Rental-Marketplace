import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';
import { ShieldCheck, FileText, Camera, AlertTriangle, CheckCircle2, ChevronLeft, Image as ImageIcon } from 'lucide-react';

const KYCSubmission = () => {
  const navigate = useNavigate();

  const [documentType, setDocumentType] = useState('AADHAAR');
  const [documentNumber, setDocumentNumber] = useState('');
  
  const [frontFile, setFrontFile] = useState(null);
  const [backFile, setBackFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [hasExistingKyc, setHasExistingKyc] = useState(false);
  const [existingStatus, setExistingStatus] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchKyc = async () => {
      setLoading(true);
      try {
        const response = await client.get('/kyc/my');
        if (response.data && response.data.success && response.data.data) {
          const kyc = response.data.data;
          setExistingStatus(kyc.status);
          setHasExistingKyc(true);
        }
      } catch (err) {
        console.error('Failed to load KYC detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchKyc();
  }, []);

  const handleFileChange = (e, setFileState) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5242880) {
      setErrorMessage('File size exceeds the maximum limit of 5 MB.');
      return;
    }

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setErrorMessage('Unsupported file format. Only JPG, JPEG, PNG, and PDF are allowed.');
      return;
    }

    setErrorMessage('');
    setFileState(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!frontFile) {
      setErrorMessage('Front photo of your identity document is required.');
      return;
    }
    if (!documentNumber.trim()) {
      setErrorMessage('Document number is required.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.append('documentType', documentType);
      formData.append('documentNumber', documentNumber);
      formData.append('frontFile', frontFile);
      if (backFile) formData.append('backFile', backFile);
      if (selfieFile) formData.append('selfieFile', selfieFile);

      const isResubmit = existingStatus === 'REJECTED';
      const url = isResubmit ? '/kyc/resubmit' : '/kyc/submit';
      const method = isResubmit ? 'PUT' : 'POST';

      const response = await client({
        method,
        url,
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data && response.data.success) {
        setSuccessMessage('Identity documents uploaded successfully! Status is now PENDING.');
        setTimeout(() => {
          navigate('/kyc/status');
        }, 1500);
      }
    } catch (err) {
      console.error('KYC submission failed:', err);
      const message = err.response?.data?.message || 'Failed to submit verification details. Please verify files.';
      setErrorMessage(message);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (hasExistingKyc && existingStatus === 'APPROVED') {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-white border border-slate-200 p-8 rounded-xl shadow-stitch-md">
        <ShieldCheck className="h-16 w-16 text-emerald-500 mx-auto" />
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Verification Complete</h2>
        <p className="text-slate-500 text-sm">
          Your KYC verification has already been approved! You have full rights to create listings and rent gear.
        </p>
        <Link to="/dashboard" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all inline-block shadow-md shadow-blue-600/10">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  if (hasExistingKyc && existingStatus === 'PENDING') {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-white border border-slate-200 p-8 rounded-xl shadow-stitch-md">
        <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto animate-pulse" />
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Verification Pending</h2>
        <p className="text-slate-500 text-sm">
          You already have a verification request pending review. Please wait for an administrator to review your request.
        </p>
        <Link to="/kyc/status" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all inline-block">
          View KYC Details
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Link to="/kyc/status" className="text-slate-500 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">Identity Verification (KYC)</h2>
          <p className="text-sm text-slate-500">Provide identity details and selfie photo to unlock listing capabilities</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-stitch-sm">
        
        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg flex items-center space-x-2 text-sm font-semibold">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg flex items-center space-x-2 text-sm font-semibold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Document Type */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Document Type</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-950 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-medium"
              >
                <option value="AADHAAR">Aadhaar Card</option>
                <option value="PAN">PAN Card</option>
                <option value="PASSPORT">Passport</option>
              </select>
            </div>

            {/* Document Number */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Document Number</label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                disabled={submitting}
                required
                className="bg-slate-50 border border-slate-200 text-slate-900 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                placeholder="e.g., 1234-5678-9012"
              />
            </div>

          </div>

          {/* Section 2: Secure File Uploads */}
          <div className="border-t border-slate-100 pt-6 space-y-6">
            
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5 text-base">
              <FileText className="h-5 w-5 text-blue-600" /> Upload Verification Documents
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Front Photo */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Document Front (Required)</label>
                <div className="border border-dashed border-slate-300 rounded-xl p-4.5 text-center bg-slate-50/50 hover:bg-slate-100/50 transition-colors relative">
                  <ImageIcon className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <span className="text-xs text-slate-500 block truncate font-semibold">{frontFile ? frontFile.name : 'Choose Front File'}</span>
                  <input
                    type="file"
                    required
                    onChange={(e) => handleFileChange(e, setFrontFile)}
                    disabled={submitting}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept="image/jpeg,image/png,application/pdf"
                  />
                </div>
              </div>

              {/* Back Photo */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Document Back (Optional)</label>
                <div className="border border-dashed border-slate-300 rounded-xl p-4.5 text-center bg-slate-50/50 hover:bg-slate-100/50 transition-colors relative">
                  <ImageIcon className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <span className="text-xs text-slate-500 block truncate font-semibold">{backFile ? backFile.name : 'Choose Back File'}</span>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setBackFile)}
                    disabled={submitting}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept="image/jpeg,image/png,application/pdf"
                  />
                </div>
              </div>

              {/* Selfie Photo */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Selfie Photo (Optional)</label>
                <div className="border border-dashed border-slate-300 rounded-xl p-4.5 text-center bg-slate-50/50 hover:bg-slate-100/50 transition-colors relative">
                  <Camera className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <span className="text-xs text-slate-500 block truncate font-semibold">{selfieFile ? selfieFile.name : 'Choose Selfie File'}</span>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setSelfieFile)}
                    disabled={submitting}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept="image/jpeg,image/png,application/pdf"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Form Actions */}
          <div className="border-t border-slate-100 pt-6 flex justify-end space-x-3">
            <Link
              to="/kyc/status"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-bold border border-slate-200 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-all flex items-center justify-center disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                'Submit Documents'
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default KYCSubmission;
