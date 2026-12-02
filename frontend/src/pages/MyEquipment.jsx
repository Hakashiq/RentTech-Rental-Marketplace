import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import KYCAlertBanner from '../components/KYCAlertBanner';
import { Camera, Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { resolveImageUrl } from '../api/imageHelper';

const MyEquipment = () => {
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const fetchMyEquipment = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/equipment/my');
      if (response.data && response.data.success) {
        setEquipmentList(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load owned listings:', err);
      setError('Could not retrieve your equipment listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEquipment();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This listing will be soft-deleted and hidden from catalog searches, but historical bookings remain intact.`)) {
      return;
    }
    
    try {
      const response = await client.delete(`/equipment/${id}`);
      if (response.data && response.data.success) {
        setActionMessage(`"${title}" deleted successfully.`);
        setTimeout(() => setActionMessage(''), 3000);
        setEquipmentList(equipmentList.filter(eq => eq.id !== id));
      }
    } catch (err) {
      console.error('Deletion failed:', err);
      alert('Failed to delete listing. Please try again later.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* KYC Warning banner */}
      <KYCAlertBanner />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Equipment Listings</h2>
          <p className="text-sm text-slate-500">Manage your published rental equipment catalog</p>
        </div>
        <Link
          to="/equipment/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> List New Equipment
        </Link>
      </div>

      {/* Info Message Banner */}
      {actionMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg text-sm font-medium">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : equipmentList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm animate-fade-in">
          <Camera className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-1">No listings created yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm mb-6">
            Share your camera gear, lenses, lighting packages, or drones to start earning rental income.
          </p>
          <Link
            to="/equipment/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all inline-block shadow-md shadow-blue-600/10"
          >
            Create First Listing
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-stitch-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-xs font-bold border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">Gear Details</th>
                  <th scope="col" className="px-6 py-4 text-left">Category</th>
                  <th scope="col" className="px-6 py-4 text-left">Daily Price</th>
                  <th scope="col" className="px-6 py-4 text-left">Location</th>
                  <th scope="col" className="px-6 py-4 text-left">Status</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 text-sm text-slate-700 font-semibold">
                {equipmentList.map((eq) => {
                  const hasImages = eq.imageUrls && eq.imageUrls.length > 0;
                  const thumbUrl = hasImages ? resolveImageUrl(eq.imageUrls[0], 200) : null;
                  
                  return (
                    <tr key={eq.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Title & Preview Image */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {thumbUrl ? (
                              <img src={thumbUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Camera className="h-4 w-4 text-slate-300" />
                            )}
                          </div>
                          <div>
                            <Link to={`/equipment/${eq.id}`} className="text-slate-900 font-bold hover:text-blue-600 transition-colors line-clamp-1">
                              {eq.title}
                            </Link>
                            <span className="text-xs text-slate-400 font-normal">{eq.brand} · {eq.model}</span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-500 font-medium">{eq.category}</span>
                      </td>

                      {/* Daily Rental Price */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-extrabold text-blue-600">₹{eq.dailyRentalPrice}</span>
                      </td>

                      {/* Neighborhood Area */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-500 flex items-center gap-1 text-xs font-medium">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" /> {eq.area}, {eq.city}
                        </span>
                      </td>

                      {/* Status Badges conforming to Stitch */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide border ${
                          eq.availabilityStatus === 'AVAILABLE' ? 'bg-accent-emerald-bg text-accent-emerald-text border-accent-emerald-border/60' :
                          eq.availabilityStatus === 'RENTED' ? 'bg-primary-50 text-primary-600 border-primary-100' :
                          'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {eq.availabilityStatus}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/equipment/${eq.id}/edit`}
                            className="text-slate-400 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition-all"
                            title="Edit Listing"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(eq.id, eq.title)}
                            className="text-slate-400 hover:text-red-600 p-2 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                            title="Delete Listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyEquipment;
