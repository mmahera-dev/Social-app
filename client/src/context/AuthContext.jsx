import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api, { backendConfigured } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!backendConfigured) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch((error) => {
        if (error.response?.status !== 401) console.error("Could not restore session:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(identifier, password) {
      const { data } = await api.post("/auth/login", { identifier, password });
      setUser(data.user);
    },
    async register(values) {
      const { data } = await api.post("/auth/register", values);
      setUser(data.user);
    },
    async logout() {
      await api.post("/auth/logout");
      setUser(null);
    },
    updateUser(updated) {
      setUser(updated);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
