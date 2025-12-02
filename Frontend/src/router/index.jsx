// src/router/index.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";

// ===== Student pages =====
import WelcomePage from "../pages/student/WelcomePage";
import DashboardPage from "../pages/student/DashboardPage";
import EnrollPage from "../pages/student/EnrollPage";
import EnrollHistoryPage from "../pages/student/EnrollHistoryPage";
import ProfilePage from "../pages/student/ProfilePage";
import ChangePasswordPage from "../pages/student/ChangePasswordPage";

// ===== Admin pages =====
import AdminOverviewPage from "../pages/admin/AdminOverviewPage";
import AdminRegistrationWindowsPage from "../pages/admin/AdminRegistrationWindowsPage";
import AdminEnrollmentRulesPage from "../pages/admin/AdminEnrollmentRulesPage";
import AdminCourseCatalogPage from "../pages/admin/AdminCourseCatalogPage";
import AdminClassOfferingsPage from "../pages/admin/AdminClassOfferingsPage";
import AdminLayout from "../pages/admin/AdminLayout";

import NotFoundPage from "../pages/misc/NotFoundPage";
import ProtectedRoute from "../components/common/ProtectedRoute";

export default function AppRouter() {
  return (
    <Router>
      <Routes>
        {/* Luôn đưa gốc site về trang login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* ===== STUDENT AREA ===== */}

        {/* Bước 1 sau khi login student: Welcome */}
        <Route
          path="/welcome"
          element={
            <ProtectedRoute requiredRole="student">
              <WelcomePage />
            </ProtectedRoute>
          }
        />

        {/* Dashboard chính của student */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="student">
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/enroll"
          element={
            <ProtectedRoute requiredRole="student">
              <EnrollPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/enroll-history"
          element={
            <ProtectedRoute requiredRole="student">
              <EnrollHistoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute requiredRole="student">
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/change-password"
          element={
            <ProtectedRoute requiredRole="student">
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />

        {/* ===== ADMIN AREA (có sidebar AdminLayout) ===== */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* /admin → tự redirect sang /admin/overview */}
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<AdminOverviewPage />} />
          <Route
            path="registration-windows"
            element={<AdminRegistrationWindowsPage />}
          />
          <Route
            path="enrollment-rules"
            element={<AdminEnrollmentRulesPage />}
          />
          <Route path="course-catalog" element={<AdminCourseCatalogPage />} />
          <Route path="class-offerings" element={<AdminClassOfferingsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
