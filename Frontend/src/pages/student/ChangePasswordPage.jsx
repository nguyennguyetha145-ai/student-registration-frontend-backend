// src/pages/student/ChangePasswordPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await authService.changePassword(oldPassword, newPassword);

      if (res && res.success) {
        setMessage("Password changed successfully.");
        // có thể reset form nếu muốn
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");

        // ví dụ: quay lại dashboard sau 1.5s
        setTimeout(() => navigate("/dashboard"), 1500);
      } else {
        setError(res?.message || "Password change failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Server error, please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 80 }}>
      <div
        style={{
          width: 450,
          background: "#fff",
          padding: 30,
          borderRadius: 10,
          boxShadow: "0 0 12px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: 20 }}>
          Change Password
        </h2>

        {error && <p style={{ color: "red", marginBottom: 10 }}>{error}</p>}
        {message && <p style={{ color: "green", marginBottom: 10 }}>{message}</p>}

        <form onSubmit={handleChangePassword}>
          <label>Old Password</label>
          <input
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
            style={input}
          />

          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            style={input}
          />

          <label>Confirm Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            style={input}
          />

          <button type="submit" style={btn} disabled={isSubmitting}>
            {isSubmitting ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

const input = {
  width: "100%",
  padding: 10,
  marginBottom: 15,
  border: "1px solid #ccc",
  borderRadius: 6,
};

const btn = {
  width: "100%",
  padding: 10,
  background: "#224163ff",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  opacity: 1,
};
