// src/pages/student/DashboardPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../services/apiClient";

export default function DashboardPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("Student");
  const [level, setLevel] = useState("Undergraduate");
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const initFromLocal = () => {
      try {
        const storedUser = localStorage.getItem("currentUser");
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setName(parsed.name || parsed.regNo || "Student");

          const localLevel =
            localStorage.getItem("selectedLevel") ||
            parsed.selectedLevel ||
            "Undergraduate";

          const localSemester =
            localStorage.getItem("selectedSemester") ||
            parsed.semester ||
            parsed.selectedSemester ||
            "";

          setLevel(localLevel);
          setSemester(localSemester);
        } else {
          const localLevel =
            localStorage.getItem("selectedLevel") || "Undergraduate";
          const localSemester =
            localStorage.getItem("selectedSemester") || "";

          setLevel(localLevel);
          setSemester(localSemester);
        }
      } catch (e) {
        console.warn("Cannot parse currentUser from localStorage", e);
      }
    };

    const fetchDashboardFromBackend = async () => {
      setError("");
      setLoading(true);

      try {
        const storedUser = localStorage.getItem("currentUser");
        if (!storedUser) {
          // Không có thông tin user thì chỉ dùng local fallback
          return;
        }

        const parsed = JSON.parse(storedUser);
        const regNo =
          parsed.regNo ||
          parsed.StudentRegno ||
          parsed.studentRegNo ||
          parsed.username;

        if (!regNo) {
          return;
        }

        // Gọi API backend lấy thông tin dashboard sinh viên
        const res = await apiClient.get("/api/student_dashboard.php", {
          params: { regno: regNo },
        });

        const data = res.data;

        if (!data || data.success !== true) {
          throw new Error(data?.message || "Failed to load dashboard data.");
        }

        if (!isMounted) return;

        const profile = data.profile || {};

        setName(
          profile.studentName ||
            profile.name ||
            parsed.name ||
            regNo ||
            "Student"
        );

        setLevel(
          profile.level ||
            profile.programLevel ||
            parsed.selectedLevel ||
            "Undergraduate"
        );

        setSemester(
          profile.semesterLabel ||
            profile.semester ||
            parsed.semester ||
            parsed.selectedSemester ||
            ""
        );
      } catch (err) {
        console.error("Error loading student dashboard:", err);
        if (isMounted) {
          setError(
            err?.message || "Failed to load dashboard data from server."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // 1. Lấy tạm từ localStorage để không bị trắng
    initFromLocal();
    // 2. Gọi backend override lại cho đúng DB
    fetchDashboardFromBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="dashboard-wrapper">
      {/* dùng lại topbar giống Welcome/Login cho đồng bộ */}
      <header className="login-topbar">
        <div className="login-brand">ONLINE COURSE REGISTRATION</div>
        <button
          type="button"
          className="login-topbar-home"
          onClick={() => navigate("/login")}
        >
          Logout
        </button>
      </header>

      <main className="dashboard-main">
        <div style={{ width: "100%", maxWidth: 1080, margin: "0 auto" }}>
          {/* Header dashboard */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 24,
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
                Welcome, {name}
              </h1>
              <p style={{ marginTop: 8, color: "#4b5563", fontSize: 14 }}>
                Level: <strong>{level}</strong>
                {semester && (
                  <>
                    {" "}
                    • Semester: <strong>{semester}</strong>
                  </>
                )}
              </p>
              {loading && (
                <p style={{ marginTop: 4, fontSize: 12, color: "#6b7280" }}>
                  Loading dashboard data...
                </p>
              )}
              {error && (
                <p style={{ marginTop: 4, fontSize: 12, color: "red" }}>
                  {error}
                </p>
              )}
            </div>
          </div>

          {/* Các ô chức năng */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
            }}
          >
            {/* Enroll courses */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 10,
                padding: 20,
                boxShadow: "0 8px 18px rgba(15,23,42,0.08)",
                cursor: "pointer",
              }}
              onClick={() => navigate("/enroll")}
            >
              <h2 style={{ margin: 0, fontSize: 18 }}>Enroll Courses</h2>
              <p style={{ marginTop: 8, fontSize: 13, color: "#6b7280" }}>
                Browse available classes and register for courses.
              </p>
            </div>

            {/* Lịch sử đăng ký */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 10,
                padding: 20,
                boxShadow: "0 8px 18px rgba(15,23,42,0.08)",
                cursor: "pointer",
              }}
              onClick={() => navigate("/enroll-history")}
            >
              <h2 style={{ margin: 0, fontSize: 18 }}>Enrollment History</h2>
              <p style={{ marginTop: 8, fontSize: 13, color: "#6b7280" }}>
                View and manage your previous course registrations.
              </p>
            </div>

            {/* Hồ sơ sinh viên */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 10,
                padding: 20,
                boxShadow: "0 8px 18px rgba(15,23,42,0.08)",
                cursor: "pointer",
              }}
              onClick={() => navigate("/profile")}
            >
              <h2 style={{ margin: 0, fontSize: 18 }}>Profile</h2>
              <p style={{ marginTop: 8, fontSize: 13, color: "#6b7280" }}>
                View your student information and academic details.
              </p>
            </div>

            {/* Đổi mật khẩu */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 10,
                padding: 20,
                boxShadow: "0 8px 18px rgba(15,23,42,0.08)",
                cursor: "pointer",
              }}
              onClick={() => navigate("/change-password")}
            >
              <h2 style={{ margin: 0, fontSize: 18 }}>Change Password</h2>
              <p style={{ marginTop: 8, fontSize: 13, color: "#6b7280" }}>
                Update your account password for better security.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
