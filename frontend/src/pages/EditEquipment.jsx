import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { useForm } from 'react-hook-form';
import { Camera, Image as ImageIcon, AlertTriangle, CheckCircle2, ChevronLeft, Trash2 } from 'lucide-react';

const EditEquipment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Loading States
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Existing Equipment Images
  const [existingImages, setExistingImages] = useState([]);
  
  // Local New Image Upload States
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState('');

  const categories = ['Cameras', 'Lenses', 'Drones', 'Gimbals', 'Lighting', 'Audio', 'Accessories'];
  const conditions = ['New', 'Like New', 'Good', 'Fair'];
  const cities = ['Coimbatore', 'Peelamedu', 'Gandhipuram', 'RS Puram', 'Chennai', 'Bangalore'];

  useEffect(() => {
    const fetchEquipment = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await client.get(`/equipment/${id}`);
        if (response.data && response.data.success) {
          const data = response.data.data;
          reset(data); // Fill form
          // Fetch existing images metadata
          const imgResponse = await client.get(`/equipment/${id}/images`);
          if (imgResponse.data && imgResponse.data.success) {
            setExistingImages(imgResponse.data.data || []);
          }
        }
      } catch (err) {
        console.error('Failed to load details:', err);
        setErrorMessage('Could not load equipment details.');
      } finally {
        setLoading(false);
      }
    };
    fetchEquipment();
  }, [id, reset]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Check total limit: Max 5 images (existing + new selected)
    if (existingImages.length + selectedFiles.length + files.length > 5) {
      setErrorMessage('You can upload a maximum of 5 images per equipment listing.');
      return;
    }

    const validFiles = [];
    for (let file of files) {
      if (file.size > 5242880) { // 5 MB
        setErrorMessage(`File "${file.name}" exceeds the 5MB size limit.`);
        return;
      }
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
        setErrorMessage(`File "${file.name}" has an unsupported format.`);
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

  // Delete existing image via API
  const deleteExistingImage = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this photo permanently?')) return;
    try {
      const response = await client.delete(`/equipment/${id}/images/${imageId}`);
      if (response.data && response.data.success) {
        setExistingImages(existingImages.filter(img => img.id !== imageId));
        setSuccessMessage('Photo deleted successfully.');
        setTimeout(() => setSuccessMessage(''), 2000);
      }
    } catch (err) {
      console.error('Failed to delete photo:', err);
      setErrorMessage('Failed to delete photo. Only listing owners can delete images.');
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');
    setUploadProgress('');

    try {
      // 1. Submit equipment metadata edits
      const response = await client.put(`/equipment/${id}`, data);
      if (response.data && response.data.success) {
        
        // 2. Upload new images sequentially if any files are selected
        if (selectedFiles.length > 0) {
          for (let i = 0; i < selectedFiles.length; i++) {
            const formData = new FormData();
            formData.append('file', selectedFiles[i]);
            
            setUploadProgress(`Uploading new image ${i + 1} of ${selectedFiles.length}...`);
            await client.post(`/equipment/${id}/images`, formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
          }
        }

        setSuccessMessage('Equipment listing updated successfully! Redirecting...');
        setTimeout(() => {
          navigate('/my-equipment');
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to update listing:', err);
      const message = err.response?.data?.message || 'Failed to update listing. Please verify inputs.';
      setErrorMessage(message);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-36">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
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
          <h2 className="text-2xl font-extrabold text-white">Edit Equipment Details</h2>
          <p className="text-sm text-slate-500">Modify listing specifications and catalog photo assets</p>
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
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Listing Title</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('title', { required: 'Listing title is required' })}
              />
              {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
              <textarea
                rows={4}
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && <p className="mt-1 text-xs text-rose-400">{errors.description.message}</p>}
            </div>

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

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Brand</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('brand', { required: 'Brand is required' })}
              />
              {errors.brand && <p className="mt-1 text-xs text-rose-400">{errors.brand.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Model</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('model', { required: 'Model is required' })}
              />
              {errors.model && <p className="mt-1 text-xs text-rose-400">{errors.model.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Daily Rental Price (₹)</label>
              <input
                type="number"
                step="0.01"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('dailyRentalPrice', { required: 'Daily price is required' })}
              />
              {errors.dailyRentalPrice && <p className="mt-1 text-xs text-rose-400">{errors.dailyRentalPrice.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Security Deposit (₹)</label>
              <input
                type="number"
                step="0.01"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('securityDeposit', { required: 'Security deposit is required' })}
              />
              {errors.securityDeposit && <p className="mt-1 text-xs text-rose-400">{errors.securityDeposit.message}</p>}
            </div>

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

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Neighborhood / Area</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm"
                {...register('area', { required: 'Area is required' })}
              />
              {errors.area && <p className="mt-1 text-xs text-rose-400">{errors.area.message}</p>}
            </div>

            {/* Availability Status */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Availability Status</label>
              <select
                disabled={submitting}
                className="bg-slate-950 border border-slate-800 text-slate-100 block w-full px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent text-sm cursor-pointer"
                {...register('availabilityStatus', { required: 'Status is required' })}
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="RENTED">RENTED</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
              {errors.availabilityStatus && <p className="mt-1 text-xs text-rose-400">{errors.availabilityStatus.message}</p>}
            </div>

          </div>

          {/* Section 2: Manage Existing Photos */}
          {existingImages.length > 0 && (
            <div className="border-t border-slate-800/80 pt-6 space-y-3">
              <h3 className="font-bold text-slate-300 text-base">Manage Catalog Images</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative h-20 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden group">
                    <img src={`http://localhost:8080${img.imageUrl}`} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => deleteExistingImage(img.id)}
                      className="absolute inset-0 bg-rose-950/80 text-rose-300 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Add New Photos */}
          <div className="border-t border-slate-800/80 pt-6 space-y-4">
            <div>
              <h3 className="font-bold text-slate-300 flex items-center gap-1.5 text-base">
                <Camera className="h-5 w-5 text-violet-400" /> Upload New Photos
              </h3>
              <p className="text-xs text-slate-500 mt-1">Upload additional images (Max limit: 5 total photos per equipment)</p>
            </div>

            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-slate-800 rounded-xl hover:border-slate-700 cursor-pointer bg-slate-950/20 hover:bg-slate-950/40 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="h-10 w-10 text-slate-600 mb-2" />
                  <p className="text-sm text-slate-400"><span className="font-semibold text-violet-400">Click to upload</span> new photos</p>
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

            {uploadProgress && (
              <p className="text-sm font-semibold text-violet-400 animate-pulse">{uploadProgress}</p>
            )}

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
                'Save Changes'
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default EditEquipment;
