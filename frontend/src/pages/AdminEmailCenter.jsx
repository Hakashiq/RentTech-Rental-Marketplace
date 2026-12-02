import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../context/ToastContext';
import { Search, Mail, RotateCcw, FileText, CheckCircle, XCircle, ExternalLink, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const AdminEmailCenter = () => {
  const { showToast } = useToast();
  
  // State
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedLog, setSelectedLog] = useState(null);
  const [resendingId, setResendingId] = useState(null);
  const [triggeringSummary, setTriggeringSummary] = useState(false);

  // Fetch Delivery Logs
  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get('/admin/emails', {
        params: {
          search: search,
          status: status,
          page: page,
          size: 10
        }
      });

      if (response.data && response.data.success) {
        const pageData = response.data.data;
        setLogs(pageData.content || []);
        setTotalPages(pageData.totalPages || 1);
        setTotalElements(pageData.totalElements || 0);
      }
    } catch (err) {
      console.error('Failed to retrieve email logs:', err);
      setError('Could not fetch email delivery logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, status]);

  // Handle Search Submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchLogs();
  };

  // Resend Email
  const handleResend = async (logId) => {
    setResendingId(logId);
    try {
      const response = await client.post(`/admin/emails/${logId}/resend`);
      if (response.data && response.data.success) {
        showToast('Email delivery retry dispatched successfully!', 'success');
        fetchLogs(); // Reload list to see new log record
      }
    } catch (err) {
      console.error('Email retry failed:', err);
      showToast(err.response?.data?.message || 'Failed to retry email delivery.', 'error');
    } finally {
      setResendingId(null);
    }
  };

  // Trigger Daily Summary
  const handleTriggerDailySummary = async () => {
    if (!window.confirm('Do you want to compile and send the Daily Platform Performance Summary email now?')) return;
    setTriggeringSummary(true);
    try {
      const response = await client.post('/admin/emails/daily-summary');
      if (response.data && response.data.success) {
        showToast('Daily summary report compiled and delivered!', 'success');
        fetchLogs(); // Reload logs
      }
    } catch (err) {
      console.error('Failed to trigger summary report:', err);
      showToast('Failed to trigger daily summary email.', 'error');
    } finally {
      setTriggeringSummary(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-slate-200 p-6 rounded-xl shadow-stitch-sm gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Platform Email Control Center</h2>
          <p className="text-slate-500 text-sm font-semibold">Monitor SMTP outboxes, trace templates, and manually dispatch platform operational summaries.</p>
        </div>
        <button
          onClick={handleTriggerDailySummary}
          disabled={triggeringSummary}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-lg shadow-md shadow-blue-600/10 flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Calendar className="h-4 w-4" />
          {triggeringSummary ? 'Compiling Report...' : 'Send Daily Summary'}
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-stitch-sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by recipient or subject..."
              className="bg-slate-50 border border-slate-200 text-slate-900 block w-full pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 text-sm placeholder-slate-400 font-semibold"
            />
          </div>
          
          <div className="w-full md:w-48">
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
              className="bg-slate-50 border border-slate-200 text-slate-700 block w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 text-sm font-semibold cursor-pointer"
            >
              <option value="">All Delivery Statuses</option>
              <option value="SENT">SENT</option>
              <option value="FAILED">FAILED</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold border border-slate-200 px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Logs Table Area */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-stitch-sm">
            
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 m-6 rounded-lg text-center font-medium">
                {error}
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-16 text-slate-400 font-semibold">
                <Mail className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                <p>No email delivery logs found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                    <tr>
                      <th scope="col" className="px-6 py-4 text-left">Recipient</th>
                      <th scope="col" className="px-6 py-4 text-left">Subject</th>
                      <th scope="col" className="px-6 py-4 text-left">Sent Time</th>
                      <th scope="col" className="px-6 py-4 text-left">Status</th>
                      <th scope="col" className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 text-xs text-slate-700 font-semibold">
                    {logs.map((log) => (
                      <tr 
                        key={log.id} 
                        className={`hover:bg-slate-50/40 cursor-pointer transition-colors ${selectedLog?.id === log.id ? 'bg-blue-50/20' : ''}`}
                        onClick={() => setSelectedLog(log)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-900">
                          {log.recipient}
                        </td>
                        <td className="px-6 py-4 max-w-xs truncate text-slate-600">
                          {log.subject}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-normal">
                          {new Date(log.sentTime).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {log.deliveryStatus === 'SENT' ? (
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-100">
                              <CheckCircle className="h-3 w-3" /> SENT
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 px-2 py-1 rounded-md text-[10px] font-bold border border-rose-100">
                              <XCircle className="h-3 w-3" /> FAILED
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            disabled={resendingId === log.id}
                            onClick={() => handleResend(log.id)}
                            className="bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 p-1.5 rounded-lg transition-all inline-flex items-center justify-center cursor-pointer shadow-sm"
                            title="Resend this email"
                          >
                            <RotateCcw className={`h-3.5 w-3.5 ${resendingId === log.id ? 'animate-spin' : ''}`} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center bg-white border border-slate-200 px-6 py-4 rounded-xl shadow-stitch-sm text-sm font-semibold">
              <span className="text-slate-500">Showing {logs.length} of {totalElements} logs</span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-2 rounded-lg border border-slate-200 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="bg-slate-50 px-4 py-2 border border-slate-200 rounded-lg text-slate-700">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  disabled={page === totalPages - 1}
                  onClick={() => setPage(page + 1)}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-2 rounded-lg border border-slate-200 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selected Log Inspector / Preview Area */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm min-h-[350px] flex flex-col justify-between">
            {selectedLog ? (
              <div className="space-y-4 flex-1 flex flex-col justify-between">
                
                {/* Details list */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-800 text-sm">Delivery Inspection</h3>
                    <span className="text-[10px] font-mono text-slate-400">ID #{selectedLog.id}</span>
                  </div>
                  
                  <div className="text-xs space-y-2">
                    <p className="font-semibold text-slate-500">Recipient Address</p>
                    <p className="font-bold text-slate-900 bg-slate-50 p-2 rounded border border-slate-200/60 font-mono break-all">{selectedLog.recipient}</p>

                    <p className="font-semibold text-slate-500 mt-2">Email Subject</p>
                    <p className="font-bold text-slate-800 bg-slate-50 p-2 rounded border border-slate-200/60 font-serif">{selectedLog.subject}</p>
                    
                    {selectedLog.errorMessage && (
                      <>
                        <p className="font-semibold text-red-500 mt-2">Error Log Message</p>
                        <p className="text-red-700 bg-red-50 border border-red-200 p-2.5 rounded font-mono break-words">{selectedLog.errorMessage}</p>
                      </>
                    )}
                  </div>
                </div>

                {/* HTML Iframe Preview Modal Button */}
                <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      const win = window.open("", "_blank");
                      if (win) {
                        win.document.write(selectedLog.body);
                        win.document.close();
                      }
                    }}
                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold border border-slate-200 py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Preview Template in New Tab
                  </button>

                  <button
                    disabled={resendingId === selectedLog.id}
                    onClick={() => handleResend(selectedLog.id)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-blue-600/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Trigger Resend Outbox
                  </button>
                </div>

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-slate-400 py-20 flex-grow">
                <FileText className="h-10 w-10 text-slate-200 mb-3" />
                <p className="text-xs font-semibold">Select a delivery log from the queue to view full inspection properties and render the HTML template preview.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminEmailCenter;
