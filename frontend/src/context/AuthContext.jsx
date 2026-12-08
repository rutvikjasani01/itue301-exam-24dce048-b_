import { createContext, useContext, useState } from 'react';

export const AuthContext = createContext(null);

function loadInitialAuth() {
  try {
    const raw = localStorage.getItem('medislot_auth');
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore storage errors
  }
  return { user: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitialAuth);

  const login = (userData, token) => {
    const nextAuth = {
      user: userData,
      token,
      role: userData?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem('medislot_auth', JSON.stringify(nextAuth));
  };

  const logout = () => {
    const emptyAuth = { user: null, token: null, role: null };
    setAuth(emptyAuth);
    localStorage.removeItem('medislot_auth');
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
