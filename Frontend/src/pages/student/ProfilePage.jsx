// src/pages/student/ProfilePage.jsx
import React, { useEffect, useState } from "react";

const AVATAR_STORAGE_KEY = "studentAvatarDataUrl";

export default function ProfilePage() {
  const [student, setStudent] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);

  // Đọc thông tin từ localStorage (currentUser) và avatar đã upload
  useEffect(() => {
    try {
      const storedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY);
      if (storedAvatar) {
        setAvatarUrl(storedAvatar);
      }

      const storedUser = localStorage.getItem("currentUser");
      if (storedUser) {
        const user = JSON.parse(storedUser);

        setStudent({
          regNo: user.regNo || "",
          name: user.name || user.studentName || "",
          department: user.department || "N/A",
          semester: user.semester || "N/A",
          cgpa: user.cgpa ?? "N/A",
          email: user.email || "N/A",
        });
      }
    } catch (err) {
      console.error("Error reading profile info", err);
    }
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl === "string") {
        setAvatarUrl(dataUrl);
        localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const goBackToDashboard = () => {
    window.location.href = "/dashboard";
  };

  const regNo = student?.regNo || "";
  const circleText = regNo ? regNo.slice(-1) : "?";

  return (
    <div className="dashboard-wrapper">
      {/* Topbar */}
      <header className="login-topbar">
        <div className="login-brand">ONLINE COURSE REGISTRATION</div>
        <button className="login-topbar-home" onClick={goBackToDashboard}>
          Back to Dashboard
        </button>
      </header>

      <main
        className="dashboard-main"
        style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}
      >
        <div
          style={{
            width: 420,
            background: "#fff",
            borderRadius: 20,
            padding: "40px 32px 32px",
            boxShadow: "0 18px 45px rgba(15,23,42,0.12)",
            textAlign: "center",
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: 160,
              height: 160,
              margin: "0 auto 24px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 30% 30%, #fffbeb, #f97316, #ea580c)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#111827",
              fontSize: 64,
              fontWeight: 700,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <span>{circleText}</span>
            )}
          </div>

          {/* Upload button */}
          <label
            htmlFor="avatarUpload"
            style={{
              display: "inline-block",
              padding: "8px 18px",
              borderRadius: 999,
              border: "1px solid #2563eb",
              color: "#2563eb",
              fontSize: 14,
              cursor: "pointer",
              marginBottom: 24,
            }}
          >
            Upload photo
          </label>
          <input
            id="avatarUpload"
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleAvatarChange}
          />

          {/* Thông tin chính */}
          <div style={{ marginBottom: 8, fontSize: 28, fontWeight: 600 }}>
            {student?.regNo || "N/A"}
          </div>
          <div style={{ marginBottom: 16, color: "#6b7280", fontSize: 16 }}>
            {student?.name || "Student name: N/A"}
          </div>

          {/* Thông tin chi tiết */}
          <div style={{ textAlign: "left", marginTop: 24, fontSize: 14 }}>
            <div style={{ marginBottom: 6 }}>
              <strong>Reg no:</strong> {student?.regNo || "N/A"}
            </div>
            <div style={{ marginBottom: 6 }}>
              <strong>Student name:</strong> {student?.name || "N/A"}
            </div>
            <div style={{ marginBottom: 6 }}>
              <strong>Department:</strong> {student?.department || "N/A"}
            </div>
            <div style={{ marginBottom: 6 }}>
              <strong>Semester:</strong> {student?.semester || "N/A"}
            </div>
            <div style={{ marginBottom: 6 }}>
              <strong>CGPA:</strong>{" "}
              {student?.cgpa === null || student?.cgpa === undefined
                ? "N/A"
                : student.cgpa}
            </div>
            <div style={{ marginBottom: 2 }}>
              <strong>Email:</strong> {student?.email || "N/A"}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
