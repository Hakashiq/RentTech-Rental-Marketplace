import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShieldAlert } from 'lucide-react';

const KYCModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleProceed = () => {
    onClose();
    navigate('/kyc/submit');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto font-sans" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop overlay */}
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        {/* Modal Panel */}
        <div className="inline-block align-bottom bg-white border border-slate-200 rounded-xl text-left overflow-hidden shadow-stitch-lg transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
          <div className="bg-white px-6 pt-6 pb-4 sm:p-6 sm:pb-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2" id="modal-title">
              <ShieldAlert className="h-5 w-5 text-amber-500" /> Identity Verification Required
            </h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6">
            <p className="text-slate-505 text-sm leading-relaxed">
              Identity verification is required before you can rent or list equipment. Complete your KYC verification to unlock marketplace features.
            </p>
          </div>

          <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-sm font-semibold text-slate-600 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleProceed}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4.5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-colors cursor-pointer"
            >
              Complete KYC
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KYCModal;
