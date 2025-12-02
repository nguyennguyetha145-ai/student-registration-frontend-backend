// src/pages/admin/AdminCourseCatalogPage.jsx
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

const inputStyle = {
  padding: "6px 10px",
  borderRadius: 6,
  border: "1px solid #d1d5db",
  fontSize: 13,
};

const btnPrimary = {
  padding: "8px 14px",
  borderRadius: 6,
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontSize: 14,
  cursor: "pointer",
};

const smallBtn = {
  padding: "4px 8px",
  fontSize: 12,
  borderRadius: 4,
  border: "1px solid #4b5563",
  background: "#ffffff",
  cursor: "pointer",
};

export default function AdminCourseCatalogPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingCourse, setEditingCourse] = useState(null);

  const [formCourseCode, setFormCourseCode] = useState("");
  const [formCourseName, setFormCourseName] = useState("");
  const [formCredits, setFormCredits] = useState("");
  const [formDepartment, setFormDepartment] = useState("");
  const [formType, setFormType] = useState("Compulsory");
  const [formDescription, setFormDescription] = useState("");
  const [formStatus, setFormStatus] = useState("Active");

  const fetchCourses = async () => {
    setLoading(true);
    setError("");
    try {
      // Backend cần trả về: { success:true, courses:[...]}
      const res = await apiClient.get("/api/admin_courses.php");
      const data = res.data;

      if (!data || data.success !== true) {
        setError(data?.message || "Failed to load courses.");
        setCourses([]);
      } else {
        setCourses(Array.isArray(data.courses) ? data.courses : []);
      }
    } catch (err) {
      console.error("Error loading courses:", err);
      setError("Failed to load courses.");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const departmentOptions = useMemo(() => {
    const set = new Set();
    courses.forEach((c) => {
      if (c.department) set.add(c.department);
    });
    return Array.from(set);
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      let ok = true;

      if (search.trim()) {
        const q = search.toLowerCase();
        const combined = `${course.courseCode || ""} ${course.courseName || ""}`.toLowerCase();
        ok = ok && combined.includes(q);
      }

      if (departmentFilter) {
        ok = ok && course.department === departmentFilter;
      }

      if (statusFilter) {
        ok = ok && course.status === statusFilter;
      }

      return ok;
    });
  }, [courses, search, departmentFilter, statusFilter]);

  const openAddModal = () => {
    setEditingCourse(null);
    setFormCourseCode("");
    setFormCourseName("");
    setFormCredits("");
    setFormDepartment("");
    setFormType("Compulsory");
    setFormDescription("");
    setFormStatus("Active");
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setFormCourseCode(course.courseCode || "");
    setFormCourseName(course.courseName || "");
    setFormCredits(course.credits != null ? String(course.credits) : "");
    setFormDepartment(course.department || "");
    setFormType(course.type || "Compulsory");
    setFormDescription(course.description || "");
    setFormStatus(course.status || "Active");
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setFormError("");
    setIsSaving(true);

    if (!formCourseCode.trim() || !formCourseName.trim()) {
      setFormError("Course code and name are required.");
      setIsSaving(false);
      return;
    }

    try {
      // Backend: nếu có id => update, không có id => create
      const payload = {
        id: editingCourse?.id || null,
        courseCode: formCourseCode.trim(),
        courseName: formCourseName.trim(),
        credits: formCredits ? Number(formCredits) : null,
        department: formDepartment.trim(),
        type: formType,
        description: formDescription.trim(),
        status: formStatus,
      };

      const res = await apiClient.post("/api/admin_courses_save.php", payload);
      const data = res.data;

      if (!data || data.success !== true) {
        setFormError(data?.message || "Failed to save course.");
      } else {
        // save thành công => reload list
        await fetchCourses();
        setIsModalOpen(false);
      }
    } catch (err) {
      console.error("Error saving course:", err);
      setFormError("Failed to save course.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (course) => {
    try {
      // Backend tự toggle status dựa trên id
      await apiClient.post("/api/admin_courses_toggle_status.php", {
        id: course.id,
      });
      fetchCourses();
    } catch (err) {
      console.error("Error toggling course status:", err);
      alert("Failed to toggle course status.");
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>Course Catalog</h1>
      <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 16 }}>
        Manage the list of courses offered by the university. Each course can
        have multiple class offerings.
      </p>

      {error && (
        <p style={{ color: "red", fontSize: 13, marginBottom: 8 }}>{error}</p>
      )}
      {loading && (
        <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 8 }}>
          Loading courses...
        </p>
      )}

      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          marginBottom: 12,
          flexWrap: "wrap",
        }}
      >
        <input
          type="text"
          placeholder="Search by code or name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, minWidth: 220 }}
        />

        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          style={{ ...inputStyle, minWidth: 180 }}
        >
          <option value="">All departments</option>
          {departmentOptions.map((dep) => (
            <option key={dep} value={dep}>
              {dep}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ ...inputStyle, minWidth: 140 }}
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <div style={{ flexGrow: 1 }} />

        <button type="button" style={btnPrimary} onClick={openAddModal}>
          + Add course
        </button>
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
        {filteredCourses.length === 0 ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            {loading ? "Loading..." : "No courses found."}
          </p>
        ) : (
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
          >
            <thead>
              <tr>
                <th style={th}>Course code</th>
                <th style={th}>Course name</th>
                <th style={th}>Credits</th>
                <th style={th}>Department</th>
                <th style={th}>Type</th>
                <th style={th}>Status</th>
                <th style={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course) => (
                <tr key={course.id || course.courseCode}>
                  <td style={td}>{course.courseCode}</td>
                  <td style={td}>{course.courseName}</td>
                  <td style={td}>{course.credits}</td>
                  <td style={td}>{course.department}</td>
                  <td style={td}>{course.type}</td>
                  <td style={td}>{course.status}</td>
                  <td style={td}>
                    <button
                      type="button"
                      style={smallBtn}
                      onClick={() => openEditModal(course)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      style={{
                        ...smallBtn,
                        marginLeft: 8,
                        borderColor:
                          course.status === "Active" ? "#dc2626" : "#16a34a",
                        color:
                          course.status === "Active" ? "#dc2626" : "#16a34a",
                      }}
                      onClick={() => handleToggleStatus(course)}
                    >
                      {course.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 40,
          }}
        >
          <div
            style={{
              width: 520,
              background: "#ffffff",
              borderRadius: 10,
              padding: 20,
              boxShadow: "0 10px 25px rgba(15,23,42,0.35)",
            }}
          >
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>
              {editingCourse ? "Edit course" : "Add course"}
            </h2>

            {formError && (
              <p style={{ color: "red", fontSize: 13, marginBottom: 8 }}>
                {formError}
              </p>
            )}

            <form onSubmit={handleSaveCourse}>
              <div style={{ display: "grid", gap: 10, marginBottom: 10 }}>
                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Course code
                  </label>
                  <input
                    type="text"
                    value={formCourseCode}
                    onChange={(e) => setFormCourseCode(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Course name
                  </label>
                  <input
                    type="text"
                    value={formCourseName}
                    onChange={(e) => setFormCourseName(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 13, display: "block" }}>
                      Credits
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formCredits}
                      onChange={(e) => setFormCredits(e.target.value)}
                      style={{ ...inputStyle, width: "100%" }}
                    />
                  </div>
                  <div style={{ flex: 2 }}>
                    <label style={{ fontSize: 13, display: "block" }}>
                      Department
                    </label>
                    <input
                      type="text"
                      value={formDepartment}
                      onChange={(e) => setFormDepartment(e.target.value)}
                      style={{ ...inputStyle, width: "100%" }}
                      placeholder="Faculty of ..."
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 13, display: "block" }}>
                      Course type
                    </label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value)}
                      style={{ ...inputStyle, width: "100%" }}
                    >
                      <option value="Compulsory">Compulsory</option>
                      <option value="Elective">Elective</option>
                    </select>
                  </div>
                  {editingCourse && (
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: 13, display: "block" }}>
                        Status
                      </label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value)}
                        style={{ ...inputStyle, width: "100%" }}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    style={{
                      ...inputStyle,
                      width: "100%",
                      resize: "vertical",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  style={{
                    ...smallBtn,
                    borderColor: "#d1d5db",
                    minWidth: 70,
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  style={{
                    ...btnPrimary,
                    opacity: isSaving ? 0.8 : 1,
                    minWidth: 100,
                  }}
                >
                  {isSaving
                    ? editingCourse
                      ? "Saving..."
                      : "Creating..."
                    : editingCourse
                    ? "Save course"
                    : "Create course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
