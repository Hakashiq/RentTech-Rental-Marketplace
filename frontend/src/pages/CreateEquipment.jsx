import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';
import { useForm } from 'react-hook-form';
import { Camera, Image as ImageIcon, AlertTriangle, CheckCircle2, ChevronLeft, Trash2 } from 'lucide-react';

const CreateEquipment = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();

  // KYC Verification Gating Status
  const [kycVerified, setKycVerified] = useState(false);
  const [kycLoading, setKycLoading] = useState(true);

  // Form Submission States
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Local Image Upload States
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState('');

  const categories = ['Cameras', 'Lenses', 'Drones', 'Gimbals', 'Lighting', 'Audio', 'Accessories'];
  const conditions = ['New', 'Like New', 'Good', 'Fair'];
  const cities = ['Coimbatore', 'Peelamedu', 'Gandhipuram', 'RS Puram', 'Chennai', 'Bangalore'];

  useEffect(() => {
    const checkKYC = async () => {
      try {
        const response = await client.get('/kyc/my');
        if (response.data && response.data.success && response.data.data) {
          const kyc = response.data.data;
          if (kyc.status === 'APPROVED') {
            setKycVerified(true);
          }
        }
      } catch (err) {
        console.error('Failed to verify KYC status:', err);
      } finally {
        setKycLoading(false);
      }
    };
    checkKYC();
  }, []);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Check limit: Max 5 images
    if (selectedFiles.length + files.length > 5) {
      setErrorMessage('You can upload a maximum of 5 images per equipment listing.');
      return;
    }

    // Check size & formats
    const validFiles = [];
    for (let file of files) {
      if (file.size > 5242880) { // 5 MB
        setErrorMessage(`File "${file.name}" exceeds the 5MB size limit.`);
        return;
      }
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
        setErrorMessage(`File "${file.name}" has an unsupported format. Only JPG, JPEG, PNG, and WEBP are allowed.`);
        return;
      }
      validFiles.push(file);
    }

    setErrorMessage('');
    setSelectedFiles([...selectedFiles, ...validFiles]);
  };

  const removeFile = (idx) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== idx));
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');
    setUploadProgress('');

    try {
      // 1. Submit equipment metadata
      const response = await client.post('/equipment', data);
      if (response.data && response.data.success) {
        const createdEquipment = response.data.data;
        const equipmentId = createdEquipment.id;

        // 2. Upload images sequentially if any files are selected
        if (selectedFiles.length > 0) {
          setUploadProgress('Uploading files (0/' + selectedFiles.length + ')...');
          
          for (let i = 0; i < selectedFiles.length; i++) {
            const formData = new FormData();
            formData.append('file', selectedFiles[i]);
            
            setUploadProgress(`Uploading image ${i + 1} of ${selectedFiles.length}...`);
            await client.post(`/equipment/${equipmentId}/images`, formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
          }
        }

        setSuccessMessage('Equipment listing created successfully! Redirecting...');
        setTimeout(() => {
          navigate('/my-equipment');
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to create listing:', err);
      const message = err.response?.data?.message || 'Failed to create listing. Please verify inputs.';
      setErrorMessage(message);
      setSubmitting(false);
    }
  };

  if (kycLoading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  // Gate content if KYC is not approved
  if (!kycVerified) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto" />
        <h2 className="text-2xl font-extrabold text-white">KYC Verification Required</h2>
        <p className="text-slate-400">
          Only users with an APPROVED identity verification status can publish equipment listings or upload photos.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <Link to="/" className="border border-slate-700 hover:bg-slate-800 text-slate-300 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors">
            Browse Catalog
          </Link>
          <Link to="/kyc/submit" className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-lg shadow-violet-600/10 transition-all">
            Verify Identity
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Link to="/my-equipment" className="text-slate-400 hover:text-white p-2 rounded-md">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-white">List New Equipment</h2>
          <p className="text-sm text-slate-500">Publish equipment details to the community rentals catalog</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-md">
        
        {errorMessage && (
          <div className="mb-6 bg-rose-950/20 border border-rose-800/40 text-rose-300 p-4 rounded-md flex items-center space-x-2 text-sm">
            <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 p-4 rounded-md flex items-center space-x-2 text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Section 1: Listing Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Listing Title</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="e.g., Sony FX3 cinema camera with cage"
                {...register('title', { required: 'Listing title is required' })}
              />
              {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title.message}</p>}
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
              <textarea
                rows={4}
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="Provide detailed description of what is included, lens mounts, cables, accessories..."
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && <p className="mt-1 text-xs text-rose-400">{errors.description.message}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
              <select
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm cursor-pointer"
                {...register('category', { required: 'Category is required' })}
              >
                <option value="">Select Category</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs text-rose-400">{errors.category.message}</p>}
            </div>

            {/* Condition */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Equipment Condition</label>
              <select
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm cursor-pointer"
                {...register('equipmentCondition', { required: 'Condition is required' })}
              >
                <option value="">Select Condition</option>
                {conditions.map(cd => <option key={cd} value={cd}>{cd}</option>)}
              </select>
              {errors.equipmentCondition && <p className="mt-1 text-xs text-rose-400">{errors.equipmentCondition.message}</p>}
            </div>

            {/* Brand */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Brand</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="e.g., Sony"
                {...register('brand', { required: 'Brand is required' })}
              />
              {errors.brand && <p className="mt-1 text-xs text-rose-400">{errors.brand.message}</p>}
            </div>

            {/* Model */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Model</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="e.g., FX3 Cinema"
                {...register('model', { required: 'Model is required' })}
              />
              {errors.model && <p className="mt-1 text-xs text-rose-400">{errors.model.message}</p>}
            </div>

            {/* Daily Price */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Daily Rental Price (₹)</label>
              <input
                type="number"
                step="0.01"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="₹800.00"
                {...register('dailyRentalPrice', { 
                  required: 'Daily price is required',
                  min: { value: 1, message: 'Price must be greater than 0' }
                })}
              />
              {errors.dailyRentalPrice && <p className="mt-1 text-xs text-rose-400">{errors.dailyRentalPrice.message}</p>}
            </div>

            {/* Security Deposit */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Security Deposit (₹)</label>
              <input
                type="number"
                step="0.01"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="₹5000.00"
                {...register('securityDeposit', { 
                  required: 'Security deposit is required',
                  min: { value: 0, message: 'Deposit cannot be negative' }
                })}
              />
              {errors.securityDeposit && <p className="mt-1 text-xs text-rose-400">{errors.securityDeposit.message}</p>}
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">City</label>
              <select
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm cursor-pointer"
                {...register('city', { required: 'City is required' })}
              >
                <option value="">Select City</option>
                {cities.map(ct => <option key={ct} value={ct}>{ct}</option>)}
              </select>
              {errors.city && <p className="mt-1 text-xs text-rose-400">{errors.city.message}</p>}
            </div>

            {/* Area */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Neighborhood / Area</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm placeholder-slate-700"
                placeholder="e.g., Gandhipuram"
                {...register('area', { required: 'Area is required' })}
              />
              {errors.area && <p className="mt-1 text-xs text-rose-400">{errors.area.message}</p>}
            </div>

          </div>

          {/* Section 2: Photo Uploads */}
          <div className="border-t border-slate-800/80 pt-6 space-y-4">
            <div>
              <h3 className="font-bold text-slate-300 flex items-center gap-1.5 text-base">
                <Camera className="h-5 w-5 text-violet-400" /> Equipment Images
              </h3>
              <p className="text-xs text-slate-500 mt-1">Upload up to 5 photos of the actual equipment (JPG, JPEG, PNG, WEBP, &lt;= 5MB each)</p>
            </div>

            {/* File Input widget */}
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-slate-800 rounded-xl hover:border-slate-700 cursor-pointer bg-slate-950/20 hover:bg-slate-950/40 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="h-10 w-10 text-slate-600 mb-2" />
                  <p className="text-sm text-slate-400"><span className="font-semibold text-violet-400">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-slate-600">JPG, PNG, JPEG, or WEBP (Max 5MB)</p>
                </div>
                <input
                  type="file"
                  multiple
                  disabled={submitting}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                />
              </label>
            </div>

            {/* Upload progress text */}
            {uploadProgress && (
              <p className="text-sm font-semibold text-violet-400 animate-pulse">{uploadProgress}</p>
            )}

            {/* File Preview list */}
            {selectedFiles.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {selectedFiles.map((file, idx) => {
                  const previewUrl = URL.createObjectURL(file);
                  return (
                    <div key={idx} className="relative h-20 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden group">
                      <img src={previewUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="absolute inset-0 bg-rose-950/80 text-rose-300 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="border-t border-slate-800/80 pt-6 flex justify-end space-x-3">
            <Link
              to="/my-equipment"
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-violet-600/10 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                'Save Listing'
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default CreateEquipment;
