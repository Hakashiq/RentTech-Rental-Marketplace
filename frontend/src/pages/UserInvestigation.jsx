import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { ArrowLeft, UserMinus, UserPlus, ShieldAlert, ShieldCheck, Calendar, Activity, Info, CreditCard, Star, Bell, Box } from 'lucide-react';

const UserInvestigation = ({ userId, onBack, showToast }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('TIMELINE'); // TIMELINE, EQUIPMENT, BOOKINGS, PAYMENTS, REVIEWS, NOTIFICATIONS

  const fetchDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get(`/admin/users/${userId}/investigate`);
      if (response.data && response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load user investigation profile:', err);
      setError('Could not retrieve user investigation profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [userId]);

  const handleSuspend = async () => {
    if (!window.confirm('Are you sure you want to SUSPEND this user account?')) return;
    try {
      const response = await client.put(`/admin/users/${userId}/suspend`);
      if (response.data && response.data.success) {
        showToast('User has been suspended successfully.', 'success');
        fetchDetails();
      }
    } catch (err) {
      console.error('Failed to suspend user:', err);
      showToast('Failed to suspend user.', 'error');
    }
  };

  const handleReactivate = async () => {
    if (!window.confirm('Are you sure you want to REACTIVATE this user account?')) return;
    try {
      const response = await client.put(`/admin/users/${userId}/reactivate`);
      if (response.data && response.data.success) {
        showToast('User has been reactivated successfully.', 'success');
        fetchDetails();
      }
    } catch (err) {
      console.error('Failed to reactivate user:', err);
      showToast('Failed to reactivate user.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-lg text-center font-medium">
        <p className="mb-4">{error || 'Failed to load user details.'}</p>
        <button onClick={onBack} className="bg-white border border-slate-200 text-slate-800 px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 cursor-pointer">
          Go Back
        </button>
      </div>
    );
  }

  const { profile, equipmentStats, equipmentList, bookings, payments, reviewStats, reviewsReceived, reviewsGiven, notifications, timeline, riskReport } = data;

  const renderRiskBadge = (level) => {
    switch (level) {
      case 'HIGH':
        return <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-100 text-red-800 border border-red-200">High Risk</span>;
      case 'MEDIUM':
        return <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-amber-100 text-amber-800 border border-amber-200">Medium Risk</span>;
      case 'LOW':
        return <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-blue-100 text-blue-800 border border-blue-200">Low Risk</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-emerald-100 text-emerald-800 border border-emerald-200">No Issues</span>;
    }
  };

  const getTimelineIcon = (type) => {
    switch (type) {
      case 'REGISTRATION':
        return <UserPlus className="h-4.5 w-4.5 text-blue-600" />;
      case 'KYC':
        return <ShieldCheck className="h-4.5 w-4.5 text-purple-600" />;
      case 'EQUIPMENT':
        return <Box className="h-4.5 w-4.5 text-indigo-600" />;
      case 'BOOKING':
        return <Calendar className="h-4.5 w-4.5 text-amber-600" />;
      case 'PAYMENT':
        return <CreditCard className="h-4.5 w-4.5 text-emerald-600" />;
      case 'REVIEW':
        return <Star className="h-4.5 w-4.5 text-yellow-500" fill="currentColor" />;
      default:
        return <Activity className="h-4.5 w-4.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Header Back Link */}
      <div>
        <button onClick={onBack} className="text-slate-400 hover:text-slate-700 flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors mb-3">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Platform Directory
        </button>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">User Audit & Investigation</h2>
        <p className="text-sm text-slate-500">Analyze complete profile activity, risk flags, and transactions for User #{profile.id}</p>
      </div>

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Profile Summary & Risk report */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Profile Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">User Profile</h3>
            
            <div className="space-y-3 font-semibold text-sm">
              <div>
                <span className="text-xs text-slate-400 block font-normal">Full Name</span>
                <span className="text-slate-800 font-extrabold text-base">{profile.fullName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-normal">Email</span>
                <span className="text-slate-800">{profile.email}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-normal">Phone</span>
                <span className="text-slate-800">{profile.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-normal">System Role</span>
                <span className="text-slate-800 uppercase bg-slate-100 px-2 py-0.5 rounded text-xs inline-block mt-0.5">{profile.role}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-normal">Join Date</span>
                <span className="text-slate-800">{new Date(profile.createdAt).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-normal">Last Login</span>
                <span className="text-slate-800">{profile.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString() : 'Never'}</span>
              </div>
              <div className="flex gap-4 border-t border-slate-100 pt-3">
                <div>
                  <span className="text-xs text-slate-500 block font-normal">KYC Verification</span>
                  <span className={`text-xs font-bold ${profile.kycStatus === 'APPROVED' ? 'text-emerald-600' : 'text-slate-500'}`}>{profile.kycStatus}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block font-normal">Account Status</span>
                  <span className={`text-xs font-bold ${profile.accountStatus === 'ACTIVE' ? 'text-emerald-600' : 'text-red-600'}`}>{profile.accountStatus}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Evaluation Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Risk Evaluation</h3>
              {renderRiskBadge(riskReport.riskLevel)}
            </div>

            <div className="space-y-3 pt-2">
              {riskReport.reasons.length === 0 ? (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3.5 rounded-lg text-xs font-semibold flex gap-2">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>No security issues or suspicious rule violations were triggered. This user matches standard activity boundaries.</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-red-500 block">Triggered Rules ({riskReport.reasons.length})</span>
                  <ul className="space-y-2">
                    {riskReport.reasons.map((reason, idx) => (
                      <li key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs text-slate-700 font-semibold flex items-start gap-2">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Action Verdict card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Administrative Actions</h3>
            <p className="text-xs text-slate-500">Suspending an account blocks login and active listing/booking creations. Historical transactions remain preserved.</p>
            
            <div className="space-y-2">
              {profile.accountStatus === 'ACTIVE' ? (
                <button
                  onClick={handleSuspend}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-bold shadow-md shadow-red-600/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <UserMinus className="h-4.5 w-4.5" /> Suspend Account
                </button>
              ) : (
                <button
                  onClick={handleReactivate}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-bold shadow-md shadow-emerald-600/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <UserPlus className="h-4.5 w-4.5" /> Reactivate Account
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Tabular stats logs and timeline */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Stats Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-stitch-sm">
              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Total Equipment</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{equipmentStats.totalListings}</p>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">Avail: {equipmentStats.available} | Rent: {equipmentStats.rented}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-stitch-sm">
              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Total Bookings</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{bookings.length}</p>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">Rented and Received</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-stitch-sm">
              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Payments Logged</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{payments.length}</p>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">Completed and Pending</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-stitch-sm">
              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Average Rating</span>
              <div className="flex items-center gap-1 mt-1">
                <p className="text-2xl font-extrabold text-slate-900">{reviewStats.averageRating.toFixed(1)}</p>
                <Star className="h-4.5 w-4.5 text-yellow-500 fill-current" />
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">From {reviewStats.totalReviews} reviews</span>
            </div>
          </div>

          {/* Log Navigation Tabs */}
          <div className="flex border-b border-slate-200 space-x-4 overflow-x-auto whitespace-nowrap">
            {[
              { id: 'TIMELINE', label: 'Activity Timeline', icon: Activity },
              { id: 'EQUIPMENT', label: 'Equipment Listings', icon: Box },
              { id: 'BOOKINGS', label: 'Bookings History', icon: Calendar },
              { id: 'PAYMENTS', label: 'Payments History', icon: CreditCard },
              { id: 'REVIEWS', label: 'Review Records', icon: Star },
              { id: 'NOTIFICATIONS', label: 'Notifications', icon: Bell }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    activeTab === tab.id ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Tab View */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-stitch-sm min-h-[300px]">
            
            {activeTab === 'TIMELINE' && (
              <div className="space-y-6">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Audit activity timeline</h3>
                
                {timeline.length === 0 ? (
                  <p className="text-slate-500 text-center py-12 text-sm font-medium">No system log actions recorded.</p>
                ) : (
                  <div className="relative border-l border-slate-200 pl-6 ml-3 space-y-8 py-2">
                    {timeline.map((event, idx) => (
                      <div key={idx} className="relative">
                        {/* Bullet Marker */}
                        <span className="absolute -left-[35px] top-0 bg-white border border-slate-200 rounded-full p-1.5 shadow-sm">
                          {getTimelineIcon(event.type)}
                        </span>
                        
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">
                            {new Date(event.timestamp).toLocaleString()}
                          </span>
                          <h4 className="font-extrabold text-slate-900 text-sm">{event.title}</h4>
                          <p className="text-xs text-slate-500 font-medium">{event.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'EQUIPMENT' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">Listed items ({equipmentList.length})</h3>
                
                {equipmentList.length === 0 ? (
                  <p className="text-slate-500 text-center py-12 text-sm font-semibold">No equipment listings listed by this user.</p>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="min-w-full divide-y divide-slate-200 text-sm font-semibold text-slate-700">
                      <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500">
                        <tr>
                          <th className="px-4 py-3 text-left">Gear ID</th>
                          <th className="px-4 py-3 text-left">Title</th>
                          <th className="px-4 py-3 text-left">Category</th>
                          <th className="px-4 py-3 text-left">Price/Day</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Visibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {equipmentList.map((eq) => (
                          <tr key={eq.id} className="hover:bg-slate-50/40">
                            <td className="px-4 py-3 font-mono text-slate-800">#{eq.id}</td>
                            <td className="px-4 py-3 font-bold text-slate-900">{eq.title}</td>
                            <td className="px-4 py-3 text-slate-500">{eq.category}</td>
                            <td className="px-4 py-3">₹{eq.dailyRentalPrice.toLocaleString('en-IN')}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${
                                eq.availabilityStatus === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>{eq.availabilityStatus}</span>
                            </td>
                            <td className="px-4 py-3">
                              {eq.deleted ? (
                                <span className="text-red-600 font-bold text-xs bg-red-50 px-2 py-0.5 rounded">Deleted</span>
                              ) : (
                                <span className="text-emerald-600 font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded">Active</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'BOOKINGS' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">Bookings logs ({bookings.length})</h3>
                
                {bookings.length === 0 ? (
                  <p className="text-slate-500 text-center py-12 text-sm font-semibold">No bookings found for this user.</p>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="min-w-full divide-y divide-slate-200 text-sm font-semibold text-slate-700">
                      <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500">
                        <tr>
                          <th className="px-4 py-3 text-left">Booking ID</th>
                          <th className="px-4 py-3 text-left">Equipment</th>
                          <th className="px-4 py-3 text-left">Owner</th>
                          <th className="px-4 py-3 text-left">Renter</th>
                          <th className="px-4 py-3 text-left">Dates</th>
                          <th className="px-4 py-3 text-left">Booking Status</th>
                          <th className="px-4 py-3 text-left">Payment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bookings.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50/40">
                            <td className="px-4 py-3 font-mono text-slate-800">#{b.id}</td>
                            <td className="px-4 py-3 font-bold text-slate-900">{b.equipmentTitle}</td>
                            <td className="px-4 py-3 text-slate-500">{b.ownerName}</td>
                            <td className="px-4 py-3 text-slate-500">{b.renterName}</td>
                            <td className="px-4 py-3 text-xs text-slate-500 font-normal">
                              {b.startDate} to {b.endDate}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                b.bookingStatus === 'COMPLETED' ? 'bg-blue-50 text-blue-700' :
                                b.bookingStatus === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700' :
                                b.bookingStatus === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                              }`}>{b.bookingStatus}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${
                                b.paymentStatus === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                              }`}>{b.paymentStatus}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'PAYMENTS' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">Payment transactions ({payments.length})</h3>
                
                {payments.length === 0 ? (
                  <p className="text-slate-500 text-center py-12 text-sm font-semibold">No payment transactions found.</p>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="min-w-full divide-y divide-slate-200 text-sm font-semibold text-slate-700">
                      <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500">
                        <tr>
                          <th className="px-4 py-3 text-left">Transaction Ref / Invoice</th>
                          <th className="px-4 py-3 text-left">Amount</th>
                          <th className="px-4 py-3 text-left">Deposit</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((p, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/40">
                            <td className="px-4 py-3">
                              <p className="font-mono text-slate-900 font-bold">{p.transactionReference}</p>
                              <p className="text-[10px] text-slate-400 font-normal mt-0.5">{p.invoiceNumber}</p>
                            </td>
                            <td className="px-4 py-3 font-bold text-slate-900">₹{p.amount.toLocaleString('en-IN')}</td>
                            <td className="px-4 py-3 text-slate-500">₹{p.deposit.toLocaleString('en-IN')}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${
                                p.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700' :
                                p.status === 'REFUNDED' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
                              }`}>{p.status}</span>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-500 font-normal">
                              {new Date(p.paymentDate).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'REVIEWS' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 border-b border-slate-100 pb-1.5">Reviews Received ({reviewsReceived.length})</h3>
                  {reviewsReceived.length === 0 ? (
                    <p className="text-xs text-slate-500 font-medium py-3">No reviews received yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {reviewsReceived.map((rev) => (
                        <div key={rev.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-800">{rev.reviewerName}</span>
                            <span className="text-slate-400 font-normal">{new Date(rev.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1 text-yellow-500">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`} />
                            ))}
                          </div>
                          <p className="text-xs text-slate-600 font-semibold italic">"{rev.comment}"</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 border-b border-slate-100 pb-1.5">Reviews Given ({reviewsGiven.length})</h3>
                  {reviewsGiven.length === 0 ? (
                    <p className="text-xs text-slate-500 font-medium py-3">No reviews submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {reviewsGiven.map((rev) => (
                        <div key={rev.id} className="bg-slate-100 border border-slate-200 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-800">To: {rev.revieweeName}</span>
                            <span className="text-slate-400 font-normal">{new Date(rev.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1 text-yellow-500">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`} />
                            ))}
                          </div>
                          <p className="text-xs text-slate-655 font-semibold italic">"{rev.comment}"</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'NOTIFICATIONS' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">Platform Notifications History ({notifications.length})</h3>
                
                {notifications.length === 0 ? (
                  <p className="text-slate-500 text-center py-12 text-sm font-semibold">No platform notifications sent to this user.</p>
                ) : (
                  <div className="space-y-3.5">
                    {notifications.map((n) => (
                      <div key={n.id} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-700 font-semibold">{n.message}</p>
                          <span className="text-[10px] text-slate-400 block font-bold">{new Date(n.createdAt).toLocaleString()}</span>
                        </div>
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          n.read ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}>
                          {n.read ? 'Read' : 'Unread'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default UserInvestigation;
