import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { setToken, clearToken, getToken } from './api.js';

const USER_KEY = 'repairhub_user';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  const login = useCallback((token, userObj) => {
    setToken(token);
    localStorage.setItem(USER_KEY, JSON.stringify(userObj));
    setUser(userObj);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const isLoggedIn = !!getToken() && !!user;

  // Memoized so consumers (ProtectedRoute, every page via useAuth()) don't re-render
  // on every AuthProvider render — only when something in here actually changes.
  const value = useMemo(
    () => ({ user, login, logout, updateUser, isLoggedIn }),
    [user, login, logout, updateUser, isLoggedIn]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Where each role lands after signing in.
export const homeFor = (role) => (role === 'TECHNICIAN' ? '/tech' : role === 'ADMIN' ? '/admin' : '/home');

// Wrap any route element: <ProtectedRoute><Home /></ProtectedRoute>
// Pass roles={['CUSTOMER', 'TECHNICIAN']} for screens both roles use. Default: customers only.
// Not signed in -> /login (remembering the page). Signed in with the wrong role -> that role's home.
export function ProtectedRoute({ children, roles = ['CUSTOMER'] }) {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  if (!roles.includes(user?.role)) {
    return <Navigate to={homeFor(user?.role)} replace />;
  }
  return children;
}
