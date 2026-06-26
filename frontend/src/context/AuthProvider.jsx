import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      // Just read whatever is saved — don't clear anything on init
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('token');

    const verifyToken = async () => {
      console.log('TOKEN FOUND:', token);
      if (!token) {
        if (isMounted) {
          setUser(null);
          localStorage.removeItem('user');
          setLoading(false);
        }
        return;
      }

      try {
        const res = await axios.get('http://localhost:3000/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted && res.data.success) {
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
      } catch (err) {
        if (isMounted) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          console.log(err);
          // eslint-disable-next-line no-undef
          console.log('VERIFY RESULT:', res.data);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    verifyToken();

    // Keep this tab in sync when login/logout happens in another tab
    const handleStorageChange = (e) => {
      if (e.key === 'token' || e.key === 'user') {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (!token || !savedUser) {
          setUser(null);
        } else {
          try { setUser(JSON.parse(savedUser)); } catch { setUser(null); }
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      isMounted = false;
      window.removeEventListener('storage', handleStorageChange);
    };
   
  }, []);

  const login = (userData, token) => {
    if (token) localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};