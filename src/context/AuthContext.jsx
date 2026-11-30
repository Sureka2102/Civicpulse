import { createContext, useContext, useState, useCallback } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cp_user")); } catch { return null; }
  });

  const _persist = (token, userData) => {
    localStorage.setItem("cp_token", token);
    localStorage.setItem("cp_user", JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (email, password) => {
    try {
      const { data } = await authAPI.login({ email, password });
      _persist(data.access_token, data.user);
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.response?.data?.detail || "Invalid email or password.";
      return { success: false, error: msg };
    }
  }, []);

  const register = useCallback(async (payload) => {
    try {
      const { data } = await authAPI.register(payload);
      _persist(data.access_token, data.user);
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.response?.data?.detail || "Registration failed.";
      return { success: false, error: msg };
    }
  }, []);

  // Demo quick-login — still works via real API if demo users are seeded,
  // otherwise falls back to a clear error message.
  const DEMO_CREDS = {
    citizen:     { email: "citizen@civicpulse.com",  password: "citizen123" },
    officer:     { email: "officer@civicpulse.com",  password: "officer123" },
    fieldworker: { email: "worker@civicpulse.com",   password: "worker123" },
    admin:       { email: "admin@civicpulse.com",    password: "admin123" },
  };

  const loginAs = useCallback(async (role) => {
    const creds = DEMO_CREDS[role];
    if (!creds) return null;
    const result = await login(creds.email, creds.password);
    return result.success ? result.user : null;
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem("cp_token");
    localStorage.removeItem("cp_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
