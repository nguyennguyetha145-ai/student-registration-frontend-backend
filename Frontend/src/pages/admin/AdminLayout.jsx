// src/pages/admin/AdminLayout.jsx
import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

export default function AdminLayout({ children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  // style chung cho link menu
  const linkBaseStyle = {
    display: "block",
    padding: "8px 14px",
    borderRadius: 6,
    fontSize: 14,
    textDecoration: "none",
    marginBottom: 4,
  };

  const renderLinkStyle = ({ isActive }) => ({
    ...linkBaseStyle,
    color: isActive ? "#f9fafb" : "#e5e7eb",
    backgroundColor: isActive ? "#111827" : "transparent",
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#e5e7eb",
      }}
    >
      {/* SIDEBAR */}
      <aside
        style={{
          width: 240,
          background: "#020617",
          color: "#e5e7eb",
          display: "flex",
          flexDirection: "column",
          padding: "20px 16px",
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              fontSize: 12,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#9ca3af",
              marginBottom: 4,
            }}
          >
            Admin Portal
          </div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>Course Registration</div>
        </div>

        <nav style={{ flex: 1, fontSize: 14 }}>
          <NavLink to="/admin/overview" style={renderLinkStyle} end>
            Registration Overview
          </NavLink>

          <NavLink
            to="/admin/registration-windows"
            style={renderLinkStyle}
          >
            Term &amp; Registration Windows
          </NavLink>

          <NavLink
            to="/admin/enrollment-rules"
            style={renderLinkStyle}
          >
            Enrollment Rules &amp; Policies
          </NavLink>

          <NavLink
            to="/admin/course-catalog"
            style={renderLinkStyle}
          >
            Course Catalog
          </NavLink>

          <NavLink
            to="/admin/class-offerings"
            style={renderLinkStyle}
          >
            Class Offerings
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            marginTop: 16,
            width: "100%",
            padding: "8px 10px",
            borderRadius: 999,
            border: "1px solid #f97373",
            background: "transparent",
            color: "#fecaca",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <div
        style={{
          flex: 1,
          background: "#f3f4ff",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header trên cùng */}
        <header
          style={{
            background: "#ffffff",
            borderBottom: "1px solid #e5e7eb",
            padding: "14px 24px",
          }}
        >
          <h1 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>
            Admin – Course Registration System
          </h1>
        </header>

        {/* Nội dung từng trang admin */}
        <main
          style={{
            padding: "24px 24px 32px",
            flex: 1,
          }}
        >
          {/* Hỗ trợ cả children (nếu router cũ dùng children) lẫn Outlet (nested routes) */}
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
