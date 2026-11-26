import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('laundryloop_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
        } catch (error) {
          console.error('Failed to load user profile', error);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('laundryloop_token', newToken);
    localStorage.setItem('laundryloop_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('laundryloop_token', newToken);
    localStorage.setItem('laundryloop_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('laundryloop_token');
    localStorage.removeItem('laundryloop_user');
    setToken(null);
    setUser(null);
  };

  // Demo accounts quick switcher
  const demoAccounts = {
    admin: { email: 'admin@laundryloop.com', password: 'Admin@123' },
    receptionist: { email: 'reception@laundryloop.com', password: 'Reception@123' },
    staff: { email: 'staff@laundryloop.com', password: 'Staff@123' },
    delivery: { email: 'driver@laundryloop.com', password: 'Driver@123' },
    customer: { email: 'john.doe@example.com', password: 'Customer@123' },
  };

  const quickDemoLogin = async (roleName) => {
    const creds = demoAccounts[roleName];
    if (creds) {
      return await login(creds.email, creds.password);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      role: user?.role,
      login,
      register,
      logout,
      quickDemoLogin,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
