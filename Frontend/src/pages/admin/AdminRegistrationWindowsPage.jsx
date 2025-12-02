// src/pages/admin/AdminRegistrationWindowsPage.jsx
import React, { useEffect, useState } from "react";
import apiClient from "../../services/apiClient";

export default function AdminRegistrationWindowsPage() {
  const [windows, setWindows] = useState([]);
  const [academicYear, setAcademicYear] = useState("");
  const [semester, setSemester] = useState("1");
  const [regStart, setRegStart] = useState("");
  const [regEnd, setRegEnd] = useState("");
  const [addDropDeadline, setAddDropDeadline] = useState("");
  const [status, setStatus] = useState("Open");
  const [error, setError] = useState("");

  // Load from backend (DB)
  useEffect(() => {
    const fetchWindows = async () => {
      setError("");
      try {
        const res = await apiClient.get("/api/admin_registration_windows.php");
        const data = res.data;
        if (data?.success) {
          setWindows(data.windows || []);
        } else {
          setError(
            data?.message || "Failed to load registration windows from server."
          );
        }
      } catch (err) {
        console.error("Error loading registration windows:", err);
        setError("Failed to load registration windows from server.");
      }
    };

    fetchWindows();
  }, []);

  const resetForm = () => {
    setAcademicYear("");
    setSemester("1");
    setRegStart("");
    setRegEnd("");
    setAddDropDeadline("");
    setStatus("Open");
    setError("");
  };

  const handleAddWindow = async (e) => {
    e.preventDefault();
    setError("");

    if (!academicYear || !regStart || !regEnd) {
      setError("Academic year, registration start and end dates are required.");
      return;
    }

    if (regStart > regEnd) {
      setError("Registration start date must be before or equal to end date.");
      return;
    }

    if (addDropDeadline && addDropDeadline < regEnd) {
      setError(
        "Add/Drop deadline should be on or after the registration end date."
      );
      return;
    }

    // Check duplicate: same year + semester (trên state hiện tại)
    const duplicate = windows.some(
      (w) => w.academicYear === academicYear && w.semester === semester
    );
    if (duplicate) {
      setError(
        "This academic year & semester already has a registration window."
      );
      return;
    }

    const newWindow = {
      academicYear,
      semester,
      regStart,
      regEnd,
      addDropDeadline,
      status,
    };

    try {
      const res = await apiClient.post(
        "/api/admin_registration_windows.php",
        {
          action: "create",
          window: newWindow,
        }
      );
      const data = res.data;
      if (data?.success) {
        // backend nên trả về window đã được lưu (có id)
        const created =
          data.window || { ...newWindow, id: data.id || Date.now().toString() };

        setWindows((prev) => [...prev, created]);
        resetForm();
      } else {
        setError(data?.message || "Failed to save registration window.");
      }
    } catch (err) {
      console.error("Error creating registration window:", err);
      setError("Failed to save registration window.");
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      const res = await apiClient.post(
        "/api/admin_registration_windows.php",
        {
          action: "delete",
          id,
        }
      );
      const data = res.data;
      if (data?.success) {
        setWindows((prev) => prev.filter((w) => w.id !== id));
      } else {
        setError(data?.message || "Failed to delete registration window.");
      }
    } catch (err) {
      console.error("Error deleting registration window:", err);
      setError("Failed to delete registration window.");
    }
  };

  const handleToggleStatus = async (id) => {
    setError("");
    const target = windows.find((w) => w.id === id);
    if (!target) return;

    const newStatus = target.status === "Open" ? "Closed" : "Open";

    try {
      const res = await apiClient.post(
        "/api/admin_registration_windows.php",
        {
          action: "update_status",
          id,
          status: newStatus,
        }
      );
      const data = res.data;
      if (data?.success) {
        setWindows((prev) =>
          prev.map((w) =>
            w.id === id ? { ...w, status: newStatus } : w
          )
        );
      } else {
        setError(data?.message || "Failed to update window status.");
      }
    } catch (err) {
      console.error("Error updating window status:", err);
      setError("Failed to update window status.");
    }
  };

  return (
    <div lang="en">
      <h1 style={{ fontSize: 22, marginBottom: 16 }}>
        Term &amp; Registration Windows
      </h1>

      <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 20 }}>
        Configure registration periods for each academic year and semester.
        These windows will be used by the student portal to allow or block
        course registration and add/drop actions.
      </p>

      {/* Form */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: 8,
          padding: 16,
          marginBottom: 24,
          boxShadow: "0 1px 4px rgba(15,23,42,0.06)",
          maxWidth: 800,
        }}
      >
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>Create new window</h2>

        {error && (
          <div
            style={{
              marginBottom: 12,
              padding: "8px 10px",
              borderRadius: 6,
              background: "#fef2f2",
              color: "#b91c1c",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleAddWindow}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 16,
          }}
        >
          <div>
            <label style={labelStyle}>Academic year</label>
            <input
              type="text"
              placeholder="2025-2026"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              style={inputStyle}
            >
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Summer</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Registration start</label>
            <input
              lang="en"
              type="date"
              value={regStart}
              onChange={(e) => setRegStart(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Registration end</label>
            <input
              lang="en"
              type="date"
              value={regEnd}
              onChange={(e) => setRegEnd(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Add/Drop deadline</label>
            <input
              lang="en"
              type="date"
              value={addDropDeadline}
              onChange={(e) => setAddDropDeadline(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={inputStyle}
            >
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div style={{ gridColumn: "1 / span 2", textAlign: "right" }}>
            <button type="submit" style={btnPrimary}>
              Save window
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: 8,
          padding: 16,
          boxShadow: "0 1px 4px rgba(15,23,42,0.06)",
        }}
      >
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>Existing windows</h2>

        {windows.length === 0 ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            No registration windows configured yet.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 14,
            }}
          >
            <thead>
              <tr>
                <th style={th}>Academic year</th>
                <th style={th}>Semester</th>
                <th style={th}>Registration start</th>
                <th style={th}>Registration end</th>
                <th style={th}>Add/Drop deadline</th>
                <th style={th}>Status</th>
                <th style={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {windows.map((w) => (
                <tr key={w.id}>
                  <td style={td}>{w.academicYear}</td>
                  <td style={td}>{w.semester}</td>
                  <td style={td}>{w.regStart}</td>
                  <td style={td}>{w.regEnd}</td>
                  <td style={td}>{w.addDropDeadline || "-"}</td>
                  <td style={td}>{w.status}</td>
                  <td style={td}>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(w.id)}
                      style={smallBtn}
                    >
                      Toggle status
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(w.id)}
                      style={{
                        ...smallBtn,
                        marginLeft: 8,
                        borderColor: "#dc2626",
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 13,
  marginBottom: 4,
  color: "#374151",
};

const inputStyle = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #d1d5db",
  fontSize: 14,
};

const btnPrimary = {
  padding: "8px 16px",
  borderRadius: 6,
  border: "none",
  background: "#1d4ed8",
  color: "#ffffff",
  fontSize: 14,
  cursor: "pointer",
};

const th = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #e5e7eb",
};

const td = {
  padding: "8px 10px",
  borderBottom: "1px solid #f3f4f6",
};

const smallBtn = {
  padding: "4px 8px",
  fontSize: 12,
  borderRadius: 4,
  border: "1px solid #4b5563",
  background: "white",
  cursor: "pointer",
};
