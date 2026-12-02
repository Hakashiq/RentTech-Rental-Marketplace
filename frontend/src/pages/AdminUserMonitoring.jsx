import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { Search, Eye, AlertTriangle, ShieldCheck, ShieldAlert, ArrowLeft, ArrowRight, UserMinus, UserPlus } from 'lucide-react';

const AdminUserMonitoring = ({ onInvestigate, showToast }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL'); // ALL, VERIFIED, PENDING_KYC, SUSPENDED, ACTIVE, FLAGGED
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  
  // Sorting state
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState('desc');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/admin/users', {
        params: {
          search: search.trim() || null,
          filter,
          page,
          size: 10,
          sortBy,
          sortDir
        }
      });
      if (response.data && response.data.success) {
        const pageData = response.data.data;
        setUsers(pageData.content || []);
        setTotalPages(pageData.totalPages || 0);
        setTotalElements(pageData.totalElements || 0);
      }
    } catch (err) {
      console.error('Failed to load monitored users:', err);
      setError('Could not retrieve user directory. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filter, page, sortBy, sortDir]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchUsers();
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
    setPage(0);
  };

  const handleSuspendUser = async (userId) => {
    if (!window.confirm('Are you sure you want to SUSPEND this user? Suspended users will not be able to log in, create equipment listings, or place bookings.')) return;
    try {
      const response = await client.put(`/admin/users/${userId}/suspend`);
      if (response.data && response.data.success) {
        showToast('User has been suspended successfully.', 'success');
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to suspend user:', err);
      showToast('Failed to suspend user.', 'error');
    }
  };

  const handleReactivateUser = async (userId) => {
    if (!window.confirm('Are you sure you want to REACTIVATE this user?')) return;
    try {
      const response = await client.put(`/admin/users/${userId}/reactivate`);
      if (response.data && response.data.success) {
        showToast('User has been reactivated successfully.', 'success');
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to reactivate user:', err);
      showToast('Failed to reactivate user.', 'error');
    }
  };

  // Stats for current search/filter view or quick summaries
  const renderRiskBadge = (level) => {
    switch (level) {
      case 'HIGH':
        return <span className="inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-red-100 text-red-700 border border-red-200">High Risk</span>;
      case 'MEDIUM':
        return <span className="inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-amber-100 text-amber-700 border border-amber-200">Medium Risk</span>;
      case 'LOW':
        return <span className="inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-blue-100 text-blue-700 border border-blue-200">Low Risk</span>;
      default:
        return <span className="inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-100 text-emerald-700 border border-emerald-200">No Issues</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Options */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="w-full sm:flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Search Users</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search by full name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-slate-100 border border-slate-200 text-slate-900 block w-full pl-9 pr-3 py-2 rounded-lg text-sm font-semibold focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 focus:outline-none"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>
          
          <div className="w-full sm:w-1/4">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Filter Status</label>
            <select
              value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(0); }}
              className="bg-slate-50 border border-slate-205 text-slate-900 block w-full px-3 py-2 rounded-lg text-sm font-bold cursor-pointer"
            >
              <option value="ALL">All Users</option>
              <option value="VERIFIED">Verified KYC</option>
              <option value="PENDING_KYC">Pending KYC Approval</option>
              <option value="ACTIVE">Active Accounts</option>
              <option value="SUSPENDED">Suspended Accounts</option>
              <option value="FLAGGED">Flagged / Risk Flags</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 flex items-center justify-center gap-1.5 cursor-pointer h-[38px] w-full sm:w-auto"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-stitch-sm">
          <AlertTriangle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">No users found</h3>
          <p className="text-slate-500 max-w-sm mx-auto text-sm">
            Try adjusting your search criteria or changing the filter.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-stitch-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700 font-semibold">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left cursor-pointer hover:bg-slate-100/50" onClick={() => toggleSort('id')}>
                    User ID {sortBy === 'id' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th scope="col" className="px-6 py-4 text-left cursor-pointer hover:bg-slate-100/50" onClick={() => toggleSort('fullName')}>
                    Full Name {sortBy === 'fullName' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th scope="col" className="px-6 py-4 text-left cursor-pointer hover:bg-slate-100/50" onClick={() => toggleSort('email')}>
                    Email {sortBy === 'email' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th scope="col" className="px-6 py-4 text-left">Role</th>
                  <th scope="col" className="px-6 py-4 text-left">KYC</th>
                  <th scope="col" className="px-6 py-4 text-left">Status</th>
                  <th scope="col" className="px-6 py-4 text-left">Risk</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-900">
                      #{user.id}
                    </td>
                    <td className="px-6 py-4">
                      {user.fullName}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold ${
                        user.kycStatus === 'APPROVED' ? 'text-emerald-600' :
                        user.kycStatus === 'PENDING' ? 'text-amber-500' : 'text-slate-400'
                      }`}>
                        {user.kycStatus === 'APPROVED' ? (
                          <ShieldCheck className="h-4 w-4" />
                        ) : user.kycStatus === 'PENDING' ? (
                          <ShieldAlert className="h-4 w-4" />
                        ) : null}
                        {user.kycStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${
                        user.accountStatus === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                      }`}>
                        {user.accountStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {renderRiskBadge(user.riskLevel)}
                    </td>
                    <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => onInvestigate(user.id)}
                        className="bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm inline-flex items-center gap-1"
                      >
                        <Eye className="h-3.5 w-3.5" /> Investigate
                      </button>
                      
                      {user.accountStatus === 'ACTIVE' ? (
                        <button
                          onClick={() => handleSuspendUser(user.id)}
                          className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm inline-flex items-center gap-1"
                        >
                          <UserMinus className="h-3.5 w-3.5" /> Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReactivateUser(user.id)}
                          className="bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white border border-emerald-200 hover:border-emerald-600 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm inline-flex items-center gap-1"
                        >
                          <UserPlus className="h-3.5 w-3.5" /> Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-bold">
                Showing page {page + 1} of {totalPages} ({totalElements} total users)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                  className="bg-white border border-slate-200 hover:bg-slate-50 p-1.5 rounded-lg text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={page === totalPages - 1}
                  onClick={() => setPage(page + 1)}
                  className="bg-white border border-slate-200 hover:bg-slate-50 p-1.5 rounded-lg text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default AdminUserMonitoring;
