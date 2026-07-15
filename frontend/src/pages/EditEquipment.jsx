import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { useForm } from 'react-hook-form';
import { Camera, Image as ImageIcon, AlertTriangle, CheckCircle2, ChevronLeft, Trash2 } from 'lucide-react';

const EditEquipment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState('');

  const [detectingCoords, setDetectingCoords] = useState(false);

  const handleDetectCoordinates = () => {
    setDetectingCoords(true);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      setDetectingCoords(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValue('latitude', position.coords.latitude);
        setValue('longitude', position.coords.longitude);
        setDetectingCoords(false);
      },
      (err) => {
        console.error("Failed to detect coords:", err);
        alert("Failed to access your location. Please input coordinates manually or allow location permissions.");
        setDetectingCoords(false);
      }
    );
  };

  const categories = ['Cameras', 'Lenses', 'Drones', 'Gimbals', 'Lighting', 'Audio', 'Accessories'];
  const conditions = ['New', 'Like New', 'Good', 'Fair'];
  const cities = ['Coimbatore', 'Peelamedu', 'Gandhipuram', 'RS Puram', 'Chennai', 'Bangalore'];

  useEffect(() => {
    const fetchEquipment = async () => {
      setLoading(true);
      try {
        const response = await client.get(`/equipment/${id}`);
        if (response.data && response.data.success) {
          const data = response.data.data;
          reset(data);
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
    
    if (existingImages.length + selectedFiles.length + files.length > 5) {
      setErrorMessage('You can upload a maximum of 5 images per equipment listing.');
      return;
    }

    const validFiles = [];
    for (let file of files) {
      if (file.size > 5242880) {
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
      const response = await client.put(`/equipment/${id}`, data);
      if (response.data && response.data.success) {
        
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
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Link to="/my-equipment" className="text-slate-500 hover:text-slate-950 p-2 rounded-lg hover:bg-slate-100 transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">Edit Equipment Details</h2>
          <p className="text-sm text-slate-500">Modify listing specifications and catalog photo assets</p>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Listing Title</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-950 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('title', { required: 'Listing title is required' })}
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
              <textarea
                rows={4}
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-950 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-medium"
                {...register('category', { required: 'Category is required' })}
              >
                <option value="">Select Category</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Equipment Condition</label>
              <select
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-medium"
                {...register('equipmentCondition', { required: 'Condition is required' })}
              >
                <option value="">Select Condition</option>
                {conditions.map(cd => <option key={cd} value={cd}>{cd}</option>)}
              </select>
              {errors.equipmentCondition && <p className="mt-1 text-xs text-red-500">{errors.equipmentCondition.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Brand</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('brand', { required: 'Brand is required' })}
              />
              {errors.brand && <p className="mt-1 text-xs text-red-500">{errors.brand.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Model</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('model', { required: 'Model is required' })}
              />
              {errors.model && <p className="mt-1 text-xs text-red-500">{errors.model.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Daily Rental Price (₹)</label>
              <input
                type="number"
                step="0.01"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('dailyRentalPrice', { required: 'Daily price is required' })}
              />
              {errors.dailyRentalPrice && <p className="mt-1 text-xs text-red-500">{errors.dailyRentalPrice.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Security Deposit (₹)</label>
              <input
                type="number"
                step="0.01"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('securityDeposit', { required: 'Security deposit is required' })}
              />
              {errors.securityDeposit && <p className="mt-1 text-xs text-red-500">{errors.securityDeposit.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">City</label>
              <select
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-medium"
                {...register('city', { required: 'City is required' })}
              >
                <option value="">Select City</option>
                {cities.map(ct => <option key={ct} value={ct}>{ct}</option>)}
              </select>
              {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Neighborhood / Area</label>
              <input
                type="text"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                {...register('area', { required: 'Area is required' })}
              />
              {errors.area && <p className="mt-1 text-xs text-red-500">{errors.area.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Availability Status</label>
              <select
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm cursor-pointer font-medium"
                {...register('availabilityStatus', { required: 'Status is required' })}
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="RENTED">RENTED</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
              {errors.availabilityStatus && <p className="mt-1 text-xs text-red-500">{errors.availabilityStatus.message}</p>}
            </div>

            {/* Latitude */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Latitude</label>
              <input
                type="number"
                step="0.000001"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                placeholder="e.g., 11.0168"
                {...register('latitude', { required: 'Latitude coordinate is required' })}
              />
              {errors.latitude && <p className="mt-1 text-xs text-red-500">{errors.latitude.message}</p>}
            </div>

            {/* Longitude */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Longitude</label>
              <input
                type="number"
                step="0.000001"
                disabled={submitting}
                className="bg-slate-50 border border-slate-200 text-slate-955 block w-full px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm placeholder-slate-400"
                placeholder="e.g., 76.9558"
                {...register('longitude', { required: 'Longitude coordinate is required' })}
              />
              {errors.longitude && <p className="mt-1 text-xs text-red-500">{errors.longitude.message}</p>}
            </div>

            {/* Geolocation Button */}
            <div className="flex items-end md:col-span-2">
              <button
                type="button"
                onClick={handleDetectCoordinates}
                disabled={detectingCoords}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg text-sm font-bold border border-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>📍</span> {detectingCoords ? 'Detecting...' : 'Autofill GPS Coordinates'}
              </button>
            </div>

          </div>

          {/* Section 2: Manage Existing Photos */}
          {existingImages.length > 0 && (
            <div className="border-t border-slate-100 pt-6 space-y-3">
              <h3 className="font-bold text-slate-800 text-base">Manage Catalog Images</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative h-20 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden group shadow-sm">
                    <img src={`http://localhost:8080${img.imageUrl}`} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => deleteExistingImage(img.id)}
                      className="absolute inset-0 bg-red-950/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Add New Photos */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-1.5 text-base">
                <Camera className="h-5 w-5 text-blue-600" /> Upload New Photos
              </h3>
              <p className="text-xs text-slate-400 mt-1">Upload additional images (Max limit: 5 total photos per equipment)</p>
            </div>

            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl hover:border-slate-350 cursor-pointer bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="h-10 w-10 text-slate-300 mb-2" />
                  <p className="text-sm text-slate-500"><span className="font-bold text-blue-600">Click to upload</span> new photos</p>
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
              <p className="text-sm font-semibold text-blue-600 animate-pulse">{uploadProgress}</p>
            )}

            {selectedFiles.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
                {selectedFiles.map((file, idx) => {
                  const previewUrl = URL.createObjectURL(file);
                  return (
                    <div key={idx} className="relative h-20 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden group shadow-sm">
                      <img src={previewUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="absolute inset-0 bg-red-950/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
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
          <div className="border-t border-slate-100 pt-6 flex justify-end space-x-3">
            <Link
              to="/my-equipment"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-bold border border-slate-200 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
