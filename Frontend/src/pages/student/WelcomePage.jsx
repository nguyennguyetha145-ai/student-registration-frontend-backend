// src/pages/student/WelcomePage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function WelcomePage() {
  const navigate = useNavigate();

  // 👇 Đổi default value
  const [level, setLevel] = useState("Level 1");
  const [semester, setSemester] = useState("Semester 1");

  const handleSubmit = (e) => {
    e.preventDefault();

    // Lưu lựa chọn để Dashboard (hoặc các page khác) có thể dùng
    try {
      const storedUser = localStorage.getItem("currentUser");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        const updated = {
          ...parsed,
          selectedLevel: level,
          selectedSemester: semester,
        };
        localStorage.setItem("currentUser", JSON.stringify(updated));
      } else {
        localStorage.setItem(
          "currentUser",
          JSON.stringify({
            role: "student",
            selectedLevel: level,
            selectedSemester: semester,
          })
        );
      }

      // để DashboardPage đọc được
      localStorage.setItem("selectedLevel", level);
      localStorage.setItem("selectedSemester", semester);

      localStorage.setItem("welcomeDone", "true");
    } catch (err) {
      console.warn("Cannot save level/semester", err);
    }

    // Sau khi chọn xong → vào Dashboard
    navigate("/dashboard");
  };

  return (
    <div className="welcome-wrapper">
      {/* dùng lại topbar của login */}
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

      <main className="welcome-center">
        <form className="welcome-card" onSubmit={handleSubmit}>
          <h1 className="welcome-title">WELCOME</h1>
          <p className="welcome-subtitle">
            Please choose your level and semester, then click on continue to
            proceed.
          </p>

          <div className="welcome-form-row">
            <div className="welcome-field">
              <label className="welcome-label">Level</label>
              <select
                className="welcome-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {/* 👇 danh sách Level mới */}
                <option value="Level 1">Level 1</option>
                <option value="Level 2">Level 2</option>
                <option value="Level 3">Level 3</option>
                <option value="Level 4">Level 4</option>
              </select>
            </div>

            <div className="welcome-field">
              <label className="welcome-label">Semester</label>
              <select
                className="welcome-select"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                {/* 👇 danh sách Semester mới */}
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
                <option value="Summer">Summer</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary welcome-button">
            CONTINUE
          </button>
        </form>
      </main>
    </div>
  );
}
