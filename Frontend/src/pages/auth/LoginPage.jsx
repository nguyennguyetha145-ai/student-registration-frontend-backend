// src/pages/auth/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();

  const [regNo, setRegNo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      let loggedInUser = null;

      // 1. Thử login admin trước
      try {
        const admin = await authService.loginAdmin(regNo, password);

        loggedInUser = {
          regNo: admin.username,
          role: "admin",
          name: admin.name || admin.username,
          id: admin.id,
        };

        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("currentUser", JSON.stringify(loggedInUser));

        navigate("/admin");
        return; // dừng ở đây nếu là admin
      } catch (adminErr) {
        // Admin fail → thử student
        console.warn("Admin login failed, trying student login...", adminErr);
      }

      // 2. Login student
      const student = await authService.loginStudent(regNo, password);

      const studentUser = {
        regNo:
          student.StudentRegno ||
          student.studentRegNo ||
          student.regno ||
          student.regNo ||
          regNo,
        role: "student",
        // Ưu tiên fullName / studentName, nếu không có thì mới fallback về regNo
        name:
          student.studentName ||
          student.fullName ||
          student.name ||
          regNo,
        id: student.id || student.studentId || null,
        department: student.department || "N/A",
        semester: student.semester || student.session || "N/A",
        cgpa: student.cgpa ?? null,
        email:
          student.email ||
          student.studentEmail ||
          "",

        // nếu sau này backend trả luôn đường dẫn / data ảnh
        photo: student.studentPhoto || student.photo || null,
      };

      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("currentUser", JSON.stringify(studentUser));
      // Đăng nhập mới → luôn bắt đi qua Welcome
      localStorage.removeItem("welcomeDone");

      navigate("/welcome");
    } catch (err) {
      console.error("Login error:", err);
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Invalid registration number or password.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dashboard-wrapper">
      <header className="login-topbar">
        <div className="login-brand">ONLINE COURSE REGISTRATION</div>
        <button
          type="button"
          className="login-topbar-home"
          onClick={() => (window.location.href = "/")}
        >
          Home
        </button>
      </header>

      <main className="dashboard-main">
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            marginTop: 80,
          }}
        >
          <div
            style={{
              width: 460,
              background: "#ffffff",
              padding: 32,
              borderRadius: 10,
              boxShadow: "0 10px 25px rgba(15,23,42,0.12)",
            }}
          >
            <h2
              style={{
                textAlign: "center",
                marginBottom: 24,
                letterSpacing: 2,
                fontSize: 22,
              }}
            >
              LOGIN
            </h2>

            {error && (
              <p
                style={{
                  color: "red",
                  marginBottom: 16,
                  textAlign: "center",
                }}
              >
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="regNo"
                  style={{
                    display: "block",
                    marginBottom: 4,
                    fontSize: 14,
                  }}
                >
                  Reg no / Admin username
                </label>
                <input
                  id="regNo"
                  type="text"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 6,
                    border: "1px solid #d1d5db",
                    background: "#e5f0ff",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="password"
                  style={{
                    display: "block",
                    marginBottom: 4,
                    fontSize: 14,
                  }}
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 6,
                    border: "1px solid #d1d5db",
                    background: "#e5f0ff",
                    outline: "none",
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  width: "100%",
                  padding: 10,
                  marginTop: 8,
                  background: isSubmitting ? "#93c5fd" : "#2563eb",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  cursor: isSubmitting ? "default" : "pointer",
                  fontWeight: 600,
                }}
              >
                {isSubmitting ? "LOGGING IN..." : "LOGIN"}
              </button>
            </form>

            <button
              type="button"
              onClick={() =>
                alert("Forgot password flow will be implemented later.")
              }
              style={{
                marginTop: 12,
                background: "transparent",
                border: "none",
                color: "#2563eb",
                cursor: "pointer",
                padding: 0,
              }}
            >
              Forgot Password
            </button>

            <div style={{ marginTop: 16, fontSize: 13, color: "#4b5563" }}>
              <div>Students: use your registration number and password.</div>
              <div>
                Admins: use your admin username and password from the database.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
