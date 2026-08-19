import { createContext, useContext, useEffect, useState } from "react";
import {
  registerUser,
  loginUser,
  logoutUser,
  getMe as fetchMe,
} from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session

  // On first load, ask the backend "who am I?" using the httpOnly
  // cookie set at login — this is what keeps someone logged in
  // across a page refresh without storing the token in localStorage.
  useEffect(() => {
    (async () => {
      try {
        const { data } = await fetchMe();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const register = async (formData) => {
    const { data } = await registerUser(formData);
    setUser(data.user);
    return data.user;
  };

  const login = async (formData) => {
    const { data } = await loginUser(formData);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
