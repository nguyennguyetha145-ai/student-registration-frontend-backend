import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Demo: đọc user từ localStorage (nếu có)
  const [user, setUser] = useState(() => {
    const stored = window.localStorage.getItem("demoUser");
    return stored ? JSON.parse(stored) : null;
  });

  const login = (userData) => {
    setUser(userData);
    window.localStorage.setItem("demoUser", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem("demoUser");
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
