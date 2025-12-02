// src/pages/admin/AdminEnrollmentRulesPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import apiClient from "../../services/apiClient";

const th = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #e5e7eb",
};
const td = {
  padding: "8px 10px",
  borderBottom: "1px solid #f3f4f6",
};

const cardStyle = {
  background: "#ffffff",
  borderRadius: 8,
  padding: 16,
  boxShadow: "0 1px 4px rgba(15,23,42,0.06)",
};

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

const smallBtn = {
  padding: "4px 8px",
  fontSize: 12,
  borderRadius: 4,
  border: "1px solid #4b5563",
  background: "white",
  cursor: "pointer",
};

const primaryBtn = {
  padding: "8px 16px",
  borderRadius: 6,
  border: "none",
  background: "#1d4ed8",
  color: "#ffffff",
  fontSize: 14,
  cursor: "pointer",
};

export default function AdminEnrollmentRulesPage() {
  const [loading, setLoading] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [savingRule, setSavingRule] = useState(false);
  const [error, setError] = useState("");

  const [globalRules, setGlobalRules] = useState({
    minCredits: 0,
    maxCredits: 0,
    overloadMax: 0,
    overloadRequiresApproval: true,
  });

  const [programs, setPrograms] = useState([]); // {id, name}
  const [rules, setRules] = useState([]); // program-level rules

  const [filterProgramId, setFilterProgramId] = useState("");
  const [filterSemester, setFilterSemester] = useState("");

  // modal: edit global rules
  const [showGlobalEdit, setShowGlobalEdit] = useState(false);
  const [editingGlobal, setEditingGlobal] = useState(globalRules);

  // modal: add / edit program rule
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null); // null = add

  // ===== LOAD DATA FROM BACKEND =====
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        // /api/enrollment_rules.php:
        // {
        //   success: true,
        //   globalRules: {...},
        //   programs: [{id, name}],
        //   rules: [
        //     { id, programId, programName, academicYear, semester,
        //       minCredits, maxCredits, overloadAllowed, status }
        //   ]
        // }
        const res = await apiClient.get("/api/enrollment_rules.php");
        const data = res.data;

        if (!data || data.success !== true) {
          throw new Error(data?.message || "Failed to load enrollment rules.");
        }

        if (data.globalRules) {
          setGlobalRules({
            minCredits: Number(data.globalRules.minCredits ?? 0),
            maxCredits: Number(data.globalRules.maxCredits ?? 0),
            overloadMax: Number(data.globalRules.overloadMax ?? 0),
            overloadRequiresApproval:
              data.globalRules.overloadRequiresApproval === false
                ? false
                : true,
          });
          setEditingGlobal({
            minCredits: Number(data.globalRules.minCredits ?? 0),
            maxCredits: Number(data.globalRules.maxCredits ?? 0),
            overloadMax: Number(data.globalRules.overloadMax ?? 0),
            overloadRequiresApproval:
              data.globalRules.overloadRequiresApproval === false
                ? false
                : true,
          });
        }

        setPrograms(Array.isArray(data.programs) ? data.programs : []);
        setRules(Array.isArray(data.rules) ? data.rules : []);
      } catch (err) {
        console.error("Error loading enrollment rules:", err);
        setError(
          err?.message || "Failed to load enrollment rules & policies."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      if (filterProgramId && String(r.programId) !== String(filterProgramId)) {
        return false;
      }
      if (filterSemester && String(r.semester) !== String(filterSemester)) {
        return false;
      }
      return true;
    });
  }, [rules, filterProgramId, filterSemester]);

  // ===== HANDLERS =====

  const handleOpenEditGlobal = () => {
    setEditingGlobal(globalRules);
    setShowGlobalEdit(true);
  };

  const handleSaveGlobal = async (e) => {
    e.preventDefault();
    setSavingGlobal(true);
    try {
      const payload = {
        minCredits: Number(editingGlobal.minCredits || 0),
        maxCredits: Number(editingGlobal.maxCredits || 0),
        overloadMax: Number(editingGlobal.overloadMax || 0),
        overloadRequiresApproval: !!editingGlobal.overloadRequiresApproval,
      };

      const res = await apiClient.post(
        "/api/enrollment_rules_save_global.php",
        payload
      );
      const data = res.data;

      if (!data || data.success !== true) {
        throw new Error(data?.message || "Failed to save global rules.");
      }

      setGlobalRules(payload);
      setShowGlobalEdit(false);
    } catch (err) {
      console.error("Error saving global rules:", err);
      alert(err?.message || "Failed to save global rules.");
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleOpenAddRule = () => {
    setEditingRule({
      id: null,
      programId: "",
      academicYear: "", // <<-- NEW
      semester: "1",
      minCredits: "",
      maxCredits: "",
      overloadAllowed: "No",
      status: "Active",
    });
    setShowRuleForm(true);
  };

  const handleOpenEditRule = (rule) => {
    setEditingRule({
      id: rule.id,
      programId: rule.programId,
      academicYear: rule.academicYear || "", // <<-- NEW
      semester: String(rule.semester),
      minCredits: rule.minCredits,
      maxCredits: rule.maxCredits,
      overloadAllowed: rule.overloadAllowed ? "Yes" : "No",
      status: rule.status || "Active",
    });
    setShowRuleForm(true);
  };

  const handleSaveRule = async (e) => {
    e.preventDefault();
    if (!editingRule) return;

    setSavingRule(true);
    try {
      const payload = {
        id: editingRule.id,
        programId: editingRule.programId,
        academicYear: editingRule.academicYear, // <<-- NEW
        semester: editingRule.semester,
        minCredits: Number(editingRule.minCredits || 0),
        maxCredits: Number(editingRule.maxCredits || 0),
        overloadAllowed: editingRule.overloadAllowed === "Yes" ? 1 : 0,
        status: editingRule.status,
      };

      const res = await apiClient.post(
        "/api/enrollment_rules_save_rule.php",
        payload
      );
      const data = res.data;

      if (!data || data.success !== true) {
        throw new Error(data?.message || "Failed to save rule.");
      }

      // reload rules
      const res2 = await apiClient.get("/api/enrollment_rules.php");
      const data2 = res2.data;
      if (data2?.success === true && Array.isArray(data2.rules)) {
        setRules(data2.rules);
      }

      setShowRuleForm(false);
    } catch (err) {
      console.error("Error saving rule:", err);
      alert(err?.message || "Failed to save rule.");
    } finally {
      setSavingRule(false);
    }
  };

  const handleToggleStatus = async (rule) => {
    try {
      const res = await apiClient.post(
        "/api/enrollment_rules_toggle_status.php",
        { id: rule.id }
      );
      const data = res.data;
      if (!data || data.success !== true) {
        throw new Error(data?.message || "Failed to toggle status.");
      }

      setRules((prev) =>
        prev.map((r) =>
          r.id === rule.id ? { ...r, status: data.newStatus || r.status } : r
        )
      );
    } catch (err) {
      console.error("Error toggling rule status:", err);
      alert(err?.message || "Failed to toggle status.");
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 22, marginBottom: 16 }}>
        Enrollment Rules &amp; Policies
      </h1>

      <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 20 }}>
        Configure registration credit limits, prerequisite checks and retake
        rules for each academic program and semester.
      </p>

      {loading && (
        <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
          Loading rules...
        </p>
      )}
      {error && (
        <p style={{ fontSize: 13, color: "red", marginBottom: 8 }}>{error}</p>
      )}

      {/* ===== Global rules card ===== */}
      <div style={{ ...cardStyle, marginBottom: 24, maxWidth: 820 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 8 }}>
              Global credit limits (default)
            </h2>
            <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>
              These values apply to all students unless overridden by
              program-specific rules.
            </p>

            <ul style={{ fontSize: 14, paddingLeft: 18, margin: 0 }}>
              <li>
                Minimum credits per semester:{" "}
                <strong>{globalRules.minCredits}</strong>
              </li>
              <li>
                Maximum credits per semester:{" "}
                <strong>{globalRules.maxCredits}</strong>
              </li>
              <li>
                Maximum overload credits:{" "}
                <strong>{globalRules.overloadMax}</strong>{" "}
                {globalRules.overloadRequiresApproval
                  ? "(requires approval)"
                  : "(no approval required)"}
              </li>
            </ul>
          </div>

          <button
            type="button"
            style={{ ...smallBtn, marginLeft: 16 }}
            onClick={handleOpenEditGlobal}
          >
            Edit global rules
          </button>
        </div>
      </div>

      {/* ===== Program rules table ===== */}
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <h2 style={{ fontSize: 18 }}>Program-level rules</h2>
          <button type="button" style={primaryBtn} onClick={handleOpenAddRule}>
            Add rule
          </button>
        </div>

        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: 16,
            marginBottom: 12,
            alignItems: "flex-end",
          }}
        >
          <div style={{ minWidth: 240 }}>
            <label style={labelStyle}>Program / Major</label>
            <select
              value={filterProgramId}
              onChange={(e) => setFilterProgramId(e.target.value)}
              style={inputStyle}
            >
              <option value="">All programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ width: 160 }}>
            <label style={labelStyle}>Semester</label>
            <select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              style={inputStyle}
            >
              <option value="">All</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Summer</option>
            </select>
          </div>
        </div>

        {filteredRules.length === 0 ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            No program-specific rules configured yet.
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
                <th style={th}>Program / Major</th>
                <th style={th}>Academic year</th> {/* NEW COLUMN */}
                <th style={th}>Semester</th>
                <th style={th}>Min credits</th>
                <th style={th}>Max credits</th>
                <th style={th}>Overload allowed</th>
                <th style={th}>Status</th>
                <th style={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRules.map((r) => (
                <tr key={r.id}>
                  <td style={td}>{r.programName || r.programId}</td>
                  <td style={td}>{r.academicYear || "-"}</td> {/* NEW CELL */}
                  <td style={td}>
                    {r.semester === 3
                      ? "Summer"
                      : `Semester ${r.semester ?? ""}`}
                  </td>
                  <td style={td}>{r.minCredits}</td>
                  <td style={td}>{r.maxCredits}</td>
                  <td style={td}>{r.overloadAllowed ? "Yes" : "No"}</td>
                  <td style={td}>{r.status || "Active"}</td>
                  <td style={td}>
                    <button
                      type="button"
                      style={smallBtn}
                      onClick={() => handleOpenEditRule(r)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      style={{
                        ...smallBtn,
                        marginLeft: 8,
                        borderColor: "#2563eb",
                        color: "#2563eb",
                      }}
                      onClick={() => handleToggleStatus(r)}
                    >
                      Toggle status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ===== Prerequisite & retake policies (static cards) ===== */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div style={cardStyle}>
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>
            Prerequisite policies
          </h2>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
            Define which courses must be completed before students can register
            for advanced courses.
          </p>
          <ul style={{ fontSize: 13, paddingLeft: 18 }}>
            <li>
              Example: CS102 – Discrete Mathematics requires CS101 –
              Introduction to Programming.
            </li>
            <li>
              Example: BA102 – Financial Accounting requires BA101 – Principles
              of Marketing.
            </li>
          </ul>
          <button
            type="button"
            style={{ ...smallBtn, marginTop: 10 }}
            onClick={() =>
              alert("Prerequisite management will be implemented later.")
            }
          >
            Manage prerequisites
          </button>
        </div>

        <div style={cardStyle}>
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>Retake policies</h2>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
            Configure how many times a course can be retaken and how grades are
            counted in GPA.
          </p>
          <ul style={{ fontSize: 13, paddingLeft: 18 }}>
            <li>Max number of retakes per course: 2 (example).</li>
            <li>
              If a course is failed 3 times, student must contact academic
              advisor.
            </li>
            <li>
              When retaking, the latest grade replaces previous ones in GPA
              calculations.
            </li>
          </ul>
          <button
            type="button"
            style={{ ...smallBtn, marginTop: 10 }}
            onClick={() =>
              alert("Retake policy configuration will be implemented later.")
            }
          >
            Edit retake rules
          </button>
        </div>
      </div>

      {/* ===== Modal: Edit global rules ===== */}
      {showGlobalEdit && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 40,
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: 10,
              padding: 20,
              width: 420,
              boxShadow: "0 10px 40px rgba(15,23,42,0.25)",
            }}
          >
            <h3 style={{ fontSize: 18, marginBottom: 12 }}>
              Edit global credit limits
            </h3>

            <form onSubmit={handleSaveGlobal}>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Minimum credits per semester</label>
                <input
                  type="number"
                  min={0}
                  value={editingGlobal.minCredits}
                  onChange={(e) =>
                    setEditingGlobal((prev) => ({
                      ...prev,
                      minCredits: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Maximum credits per semester</label>
                <input
                  type="number"
                  min={0}
                  value={editingGlobal.maxCredits}
                  onChange={(e) =>
                    setEditingGlobal((prev) => ({
                      ...prev,
                      maxCredits: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Maximum overload credits</label>
                <input
                  type="number"
                  min={0}
                  value={editingGlobal.overloadMax}
                  onChange={(e) =>
                    setEditingGlobal((prev) => ({
                      ...prev,
                      overloadMax: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Overload requires approval</label>
                <select
                  value={
                    editingGlobal.overloadRequiresApproval ? "Yes" : "No"
                  }
                  onChange={(e) =>
                    setEditingGlobal((prev) => ({
                      ...prev,
                      overloadRequiresApproval: e.target.value === "Yes",
                    }))
                  }
                  style={inputStyle}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  style={smallBtn}
                  onClick={() => setShowGlobalEdit(false)}
                  disabled={savingGlobal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={primaryBtn}
                  disabled={savingGlobal}
                >
                  {savingGlobal ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== Modal: Add / Edit program rule ===== */}
      {showRuleForm && editingRule && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 40,
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: 10,
              padding: 20,
              width: 460,
              boxShadow: "0 10px 40px rgba(15,23,42,0.25)",
            }}
          >
            <h3 style={{ fontSize: 18, marginBottom: 12 }}>
              {editingRule.id ? "Edit program rule" : "Add program rule"}
            </h3>

            <form onSubmit={handleSaveRule}>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Program / Major</label>
                <select
                  value={editingRule.programId}
                  onChange={(e) =>
                    setEditingRule((prev) => ({
                      ...prev,
                      programId: e.target.value,
                    }))
                  }
                  style={inputStyle}
                  required
                >
                  <option value="">Select a program</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* NEW Academic year field */}
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Academic year</label>
                <input
                  type="text"
                  placeholder="2025-2026"
                  value={editingRule.academicYear}
                  onChange={(e) =>
                    setEditingRule((prev) => ({
                      ...prev,
                      academicYear: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Semester</label>
                <select
                  value={editingRule.semester}
                  onChange={(e) =>
                    setEditingRule((prev) => ({
                      ...prev,
                      semester: e.target.value,
                    }))
                  }
                  style={inputStyle}
                >
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Summer</option>
                </select>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0,1fr))",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div>
                  <label style={labelStyle}>Min credits</label>
                  <input
                    type="number"
                    min={0}
                    value={editingRule.minCredits}
                    onChange={(e) =>
                      setEditingRule((prev) => ({
                        ...prev,
                        minCredits: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Max credits</label>
                  <input
                    type="number"
                    min={0}
                    value={editingRule.maxCredits}
                    onChange={(e) =>
                      setEditingRule((prev) => ({
                        ...prev,
                        maxCredits: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Overload allowed</label>
                <select
                  value={editingRule.overloadAllowed}
                  onChange={(e) =>
                    setEditingRule((prev) => ({
                      ...prev,
                      overloadAllowed: e.target.value,
                    }))
                  }
                  style={inputStyle}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Status</label>
                <select
                  value={editingRule.status}
                  onChange={(e) =>
                    setEditingRule((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  style={inputStyle}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  style={smallBtn}
                  onClick={() => setShowRuleForm(false)}
                  disabled={savingRule}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={primaryBtn}
                  disabled={savingRule}
                >
                  {savingRule ? "Saving..." : "Save rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
