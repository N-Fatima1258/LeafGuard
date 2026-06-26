import React, { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { FaBell } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const NotificationBell = () => {
  const { t, language } = useContext(AppContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now()); // captured once, then ticked via effect
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Polling effect for notifications
  useEffect(() => {
    let active = true;

    const load = () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      axios
        .get('http://localhost:3000/api/notifications', {
          headers: { Authorization: `Bearer ${token}` }
        })
        .then((res) => {
          if (!active) return;
          if (res.data.success) {
            setNotifications(res.data.notifications);
            setUnreadCount(res.data.unreadCount);
          }
        })
        .catch((err) => {
          console.error('Failed to fetch notifications:', err);
        });
    };

    const interval = setInterval(load, 15000); // poll every 15s
    load();

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Tick "now" every 30s so relative timestamps stay fresh,
  // without ever calling Date.now() during render.
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(tick);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const refreshNow = () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios
      .get('http://localhost:3000/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => {
        if (res.data.success) {
          setNotifications(res.data.notifications);
          setUnreadCount(res.data.unreadCount);
        }
      })
      .catch((err) => console.error(err));
  };

  const handleBellClick = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) refreshNow();
      return next;
    });
  };

  const handleNotificationClick = (notif) => {
    setOpen(false);
    if (notif.link) navigate(notif.link);

    const token = localStorage.getItem('token');
    axios
      .put(`http://localhost:3000/api/notifications/${notif._id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(() => {
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      })
      .catch((err) => console.error(err));
  };

  const handleMarkAllRead = () => {
    const token = localStorage.getItem('token');
    axios
      .put('http://localhost:3000/api/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      })
      .catch((err) => console.error(err));
  };

  // Pure function now — takes "now" as a parameter instead of calling Date.now() itself.
  const timeAgo = (date, nowMs) => {
    const diff = Math.floor((nowMs - new Date(date).getTime()) / 1000);
    if (diff < 60) return t('justNow');
    if (diff < 3600) return `${Math.floor(diff / 60)} ${t('minAgo')}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ${t('hourAgo')}`;
    return `${Math.floor(diff / 86400)} ${t('dayAgo')}`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleBellClick}
        className="relative p-2 sm:p-3 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-yellow-400 hover:scale-110 transition-all shadow-sm"
        aria-label="Notifications"
      >
        <FaBell size={16} className="sm:hidden" />
        <FaBell size={20} className="hidden sm:block" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-2xl z-50"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700">
            <h3 className="font-bold text-sm text-slate-700 dark:text-white">{t('notifications')}</h3>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className="text-xs text-green-600 font-semibold hover:underline">
                {t('markAllRead')}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-8">{t('noNotifications')}</p>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                className={`px-4 py-3 border-b border-gray-50 dark:border-slate-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${
                  !notif.isRead ? 'bg-green-50/60 dark:bg-slate-800/60' : ''
                }`}
              >
                <div className="flex items-start gap-2">
                  {!notif.isRead && <span className="w-2 h-2 mt-1.5 rounded-full bg-green-600 flex-shrink-0" />}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-700 dark:text-white truncate">{notif.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{notif.message}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{timeAgo(notif.createdAt, now)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;