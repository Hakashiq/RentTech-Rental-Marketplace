import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import client from '../api/client';
import { Calendar, CheckCircle2, XCircle, Ban, ShieldCheck, ShieldAlert, Star, Bell, X, Trash2, CheckSquare, MessageSquare } from 'lucide-react';

const formatRelativeTime = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  
  // Guard for future times due to slight client/server clock drifts
  if (diffMs < 0) return 'Just now';

  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
};

const getNotificationIcon = (type) => {
  switch (type) {
    case 'BOOKING_CREATED':
      return <Calendar className="h-5 w-5 text-amber-500" />;
    case 'BOOKING_ACCEPTED':
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
    case 'BOOKING_REJECTED':
      return <XCircle className="h-5 w-5 text-rose-500" />;
    case 'BOOKING_CANCELLED':
      return <Ban className="h-5 w-5 text-red-500" />;
    case 'KYC_APPROVED':
      return <ShieldCheck className="h-5 w-5 text-emerald-500" />;
    case 'KYC_REJECTED':
      return <ShieldAlert className="h-5 w-5 text-rose-500" />;
    case 'REVIEW_RECEIVED':
      return <Star className="h-5 w-5 text-amber-400 fill-amber-400" />;
    case 'SYSTEM':
      return <Bell className="h-5 w-5 text-blue-500" />;
    case 'CHAT_MESSAGE':
      return <MessageSquare className="h-5 w-5 text-indigo-500" />;
    default:
      return <Bell className="h-5 w-5 text-blue-500" />;
  }
};

const NotificationDrawer = ({ isOpen, onClose, onUnreadChange }) => {
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchNotifications = async (pageToLoad = 0, append = false) => {
    if (!isOpen) return;
    setLoading(true);
    try {
      const response = await client.get(`/notifications`, {
        params: { page: pageToLoad, size: 20 }
      });
      if (response.data && response.data.success) {
        const pageData = response.data.data;
        const newItems = pageData.content || [];
        setNotifications(prev => append ? [...prev, ...newItems] : newItems);
        setPage(pageData.number);
        setHasMore(!pageData.last);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications(0, false);
    }
  }, [isOpen]);

  const handleMarkAsRead = async (id) => {
    const target = notifications.find(n => n.id === id);
    if (!target || target.isRead || actionLoading) return;

    setActionLoading(true);
    try {
      const response = await client.put(`/notifications/${id}/read`);
      if (response.data && response.data.success) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        if (onUnreadChange) onUnreadChange();
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    const unreadExists = notifications.some(n => !n.isRead);
    if (!unreadExists || actionLoading) return;

    setActionLoading(true);
    try {
      const response = await client.put(`/notifications/read-all`);
      if (response.data && response.data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        if (onUnreadChange) onUnreadChange();
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Avoid triggering markAsRead click
    if (actionLoading) return;

    setActionLoading(true);
    try {
      const response = await client.delete(`/notifications/${id}`);
      if (response.data && response.data.success) {
        setNotifications(prev => prev.filter(n => n.id !== id));
        if (onUnreadChange) onUnreadChange();
      }
    } catch (err) {
      console.error('Failed to delete notification:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200">
          
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Notification Center</h2>
            </div>
            
            <div className="flex items-center gap-3">
              {notifications.some(n => !n.isRead) && (
                <button
                  onClick={handleMarkAllRead}
                  disabled={actionLoading}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Mark all as read"
                >
                  <CheckSquare className="h-4 w-4" /> Mark all read
                </button>
              )}
              <button 
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* List Scroll Area */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 min-h-0 bg-slate-50">
            {notifications.length === 0 && !loading ? (
              /* Empty State */
              <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
                <CheckCircle2 className="h-12 w-12 text-slate-300 mb-3" />
                <h3 className="text-base font-bold text-slate-800">You're all caught up</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  We'll let you know when updates about your rentals, bookings, or account status arrive.
                </p>
              </div>
            ) : (
              <>
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleMarkAsRead(notif.id)}
                    className={`p-4 transition-all flex gap-3.5 items-start relative group cursor-pointer ${
                      notif.isRead 
                        ? 'bg-white hover:bg-slate-50/50' 
                        : 'bg-blue-50/40 hover:bg-blue-50/80 border-l-2 border-blue-600 pl-3.5'
                    }`}
                  >
                    {/* Icon Column */}
                    <div className="mt-0.5 shrink-0 bg-white p-1.5 rounded-lg border border-slate-100 shadow-sm">
                      {getNotificationIcon(notif.notificationType)}
                    </div>

                    {/* Text Column */}
                    <div className="flex-1 space-y-1.5 pr-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 leading-tight">
                          {notif.title}
                        </span>
                        {!notif.isRead && (
                          <span className="h-2 w-2 rounded-full bg-blue-600 block shrink-0" title="Unread" />
                        )}
                      </div>
                      
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        {notif.message}
                      </p>

                      <span className="text-[10px] text-slate-400 block font-semibold">
                        {formatRelativeTime(notif.createdAt)}
                      </span>
                    </div>

                    {/* Delete Trigger */}
                    <button
                      onClick={(e) => handleDelete(e, notif.id)}
                      disabled={actionLoading}
                      className="absolute right-3.5 bottom-3.5 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-all p-1 hover:bg-slate-100 rounded cursor-pointer disabled:opacity-50"
                      title="Delete Notification"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                {/* Load More Button */}
                {hasMore && (
                  <div className="p-3 text-center bg-white border-t border-slate-100">
                    <button
                      onClick={() => fetchNotifications(page + 1, true)}
                      disabled={loading}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors py-1 px-4 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? 'Loading...' : 'Load More Notifications'}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* List Loader overlay */}
            {loading && notifications.length === 0 && (
              <div className="flex items-center justify-center h-full py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>,
    document.body
  );
};

export default NotificationDrawer;
