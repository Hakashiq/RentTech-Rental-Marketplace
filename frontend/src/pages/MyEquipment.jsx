import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import KYCAlertBanner from '../components/KYCAlertBanner';
import { Camera, Plus, Edit, Trash2, MapPin, Tag } from 'lucide-react';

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
        // Refresh local state
        setEquipmentList(equipmentList.filter(eq => eq.id !== id));
      }
    } catch (err) {
      console.error('Deletion failed:', err);
      alert('Failed to delete listing. Please try again later.');
    }
  };

  return (
    <div className="space-y-6">
      {/* KYC Warning banner */}
      <KYCAlertBanner />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">My Equipment Listings</h2>
          <p className="text-sm text-slate-500">Manage your published rental equipment catalog</p>
        </div>
        <Link
          to="/equipment/create"
          className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-500/20 transition-all flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> List New Equipment
        </Link>
      </div>

      {/* Info Message Banner */}
      {actionMessage && (
        <div className="bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 p-4 rounded-lg text-sm">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
        </div>
      ) : error ? (
        <div className="bg-rose-950/20 border border-rose-800/40 text-rose-300 p-4 rounded-lg text-center">
          {error}
        </div>
      ) : equipmentList.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <Camera className="h-12 w-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-1">No listings created yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm mb-6">
            Share your camera gear, lenses, lighting packages, or drones to start earning rental income.
          </p>
          <Link
            to="/equipment/create"
            className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all inline-block"
          >
            Create First Listing
          </Link>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
          {/* Mobile list views / Desktop Table view */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800">
              <thead className="bg-slate-950/50 text-slate-400 uppercase tracking-wider text-xs font-semibold">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">Gear Details</th>
                  <th scope="col" className="px-6 py-4 text-left">Category</th>
                  <th scope="col" className="px-6 py-4 text-left">Daily Price</th>
                  <th scope="col" className="px-6 py-4 text-left">Location</th>
                  <th scope="col" className="px-6 py-4 text-left">Status</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300 font-medium">
                {equipmentList.map((eq) => {
                  const hasImages = eq.imageUrls && eq.imageUrls.length > 0;
                  const thumbUrl = hasImages ? `http://localhost:8080${eq.imageUrls[0]}` : null;
                  
                  return (
                    <tr key={eq.id} className="hover:bg-slate-950/20 transition-colors">
                      {/* Title & Preview Image */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-12 rounded bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                            {thumbUrl ? (
                              <img src={thumbUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Camera className="h-4 w-4 text-slate-700" />
                            )}
                          </div>
                          <div>
                            <Link to={`/equipment/${eq.id}`} className="text-slate-100 font-bold hover:text-violet-400 transition-colors line-clamp-1">
                              {eq.title}
                            </Link>
                            <span className="text-xs text-slate-500">{eq.brand} · {eq.model}</span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-400">{eq.category}</span>
                      </td>

                      {/* Daily Rental Price */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-extrabold text-violet-400">₹{eq.dailyRentalPrice}</span>
                      </td>

                      {/* Neighborhood Area */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-slate-400 flex items-center gap-1 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-slate-600" /> {eq.area}, {eq.city}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                          eq.availabilityStatus === 'AVAILABLE' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-800/40' :
                          eq.availabilityStatus === 'RENTED' ? 'bg-blue-950/20 text-blue-400 border border-blue-800/40' :
                          'bg-slate-950/40 text-slate-500 border border-slate-800'
                        }`}>
                          {eq.availabilityStatus}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <div className="flex items-center justify-end space-x-2.5">
                          <Link
                            to={`/equipment/${eq.id}/edit`}
                            className="text-slate-400 hover:text-violet-400 p-1.5 hover:bg-slate-800/60 rounded-md transition-colors"
                            title="Edit Listing"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(eq.id, eq.title)}
                            className="text-slate-400 hover:text-rose-400 p-1.5 hover:bg-slate-800/60 rounded-md transition-colors"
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
