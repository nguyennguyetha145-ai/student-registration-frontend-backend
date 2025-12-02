// src/components/common/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const auth = useAuth ? useAuth() : null;
  const location = useLocation();

  // Lấy trạng thái đăng nhập & role từ context (nếu có) + localStorage (fallback)
  let isAuthenticated = auth?.isAuthenticated ?? false;
  let role = auth?.currentUser?.role ?? null;

  try {
    if (!auth) {
      const storedAuth = localStorage.getItem("isAuthenticated");
      const storedUser = localStorage.getItem("currentUser");

      if (storedAuth === "true") {
        isAuthenticated = true;
      }

      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        role = parsed.role || role;
      }
    }
  } catch (e) {
    console.warn("Cannot parse auth info from localStorage", e);
  }

  // Chưa login → đưa về /login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname || "/" }}
      />
    );
  }

  // Có yêu cầu role mà role hiện tại không khớp
  if (requiredRole && role && role !== requiredRole) {
    if (role === "admin") {
      return <Navigate to="/admin" replace />;
    }
    if (role === "student") {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}
