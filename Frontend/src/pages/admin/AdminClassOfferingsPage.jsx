// src/pages/admin/AdminClassOfferingsPage.jsx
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

export default function AdminClassOfferingsPage() {
  const [offerings, setOfferings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [courses, setCourses] = useState([]);

  const [filterYear, setFilterYear] = useState("");
  const [filterSemester, setFilterSemester] = useState("");
  const [filterProgram, setFilterProgram] = useState("");
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingOffering, setEditingOffering] = useState(null);

  const [formYear, setFormYear] = useState("");
  const [formSemester, setFormSemester] = useState("");
  const [formProgram, setFormProgram] = useState("");
  const [formCourseId, setFormCourseId] = useState("");
  const [formClassId, setFormClassId] = useState("");
  const [formLecturer, setFormLecturer] = useState("");
  const [formSchedule, setFormSchedule] = useState("");
  const [formClassroom, setFormClassroom] = useState("");
  const [formCapacity, setFormCapacity] = useState("");
  const [formStatus, setFormStatus] = useState("Open");

  const fetchOfferings = async () => {
    setLoading(true);
    setError("");
    try {
      /**
       * Backend nên trả về JSON dạng:
       * {
       *   success: true,
       *   offerings: [...],
       *   programs: [...],
       *   academicYears: [...],
       *   semesters: [...],
       *   courses: [{id, courseCode, courseName, program}]
       * }
       */
      const res = await apiClient.get("/api/admin_class_offerings.php");
      const data = res.data;

      if (!data || data.success !== true) {
        setError(data?.message || "Failed to load class offerings.");
        setOfferings([]);
        setPrograms([]);
        setAcademicYears([]);
        setSemesters([]);
        setCourses([]);
      } else {
        setOfferings(Array.isArray(data.offerings) ? data.offerings : []);
        setPrograms(Array.isArray(data.programs) ? data.programs : []);
        setAcademicYears(
          Array.isArray(data.academicYears) ? data.academicYears : []
        );
        setSemesters(Array.isArray(data.semesters) ? data.semesters : []);
        setCourses(Array.isArray(data.courses) ? data.courses : []);
      }
    } catch (err) {
      console.error("Error loading offerings:", err);
      setError("Failed to load class offerings.");
      setOfferings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfferings();
  }, []);

  const filteredOfferings = useMemo(() => {
    return offerings.filter((o) => {
      let ok = true;

      if (filterYear) ok = ok && o.academicYear === filterYear;
      if (filterSemester) ok = ok && String(o.semester) === filterSemester;
      if (filterProgram) ok = ok && o.program === filterProgram;

      if (search.trim()) {
        const q = search.toLowerCase();
        const combined = `${o.classId || ""} ${o.courseCode || ""} ${
          o.courseName || ""
        }`.toLowerCase();
        ok = ok && combined.includes(q);
      }

      return ok;
    });
  }, [offerings, filterYear, filterSemester, filterProgram, search]);

  const openAddModal = () => {
    setEditingOffering(null);
    setFormYear(filterYear || academicYears[0] || "");
    setFormSemester(filterSemester || (semesters[0] ?? ""));
    setFormProgram(filterProgram || programs[0] || "");
    setFormCourseId("");
    setFormClassId("");
    setFormLecturer("");
    setFormSchedule("");
    setFormClassroom("");
    setFormCapacity("");
    setFormStatus("Open");
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (offering) => {
    setEditingOffering(offering);
    setFormYear(offering.academicYear || "");
    setFormSemester(String(offering.semester ?? ""));
    setFormProgram(offering.program || "");
    setFormCourseId(offering.courseId || "");
    setFormClassId(offering.classId || "");
    setFormLecturer(offering.lecturer || "");
    setFormSchedule(offering.schedule || "");
    setFormClassroom(offering.classroom || "");
    setFormCapacity(
      offering.capacity != null ? String(offering.capacity) : ""
    );
    setFormStatus(offering.status || "Open");
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleSaveOffering = async (e) => {
    e.preventDefault();
    setFormError("");
    setIsSaving(true);

    if (!formYear || !formSemester || !formProgram || !formCourseId) {
      setFormError("Academic year, semester, program and course are required.");
      setIsSaving(false);
      return;
    }

    if (!formClassId.trim()) {
      setFormError("Class ID is required.");
      setIsSaving(false);
      return;
    }

    try {
      const payload = {
        id: editingOffering?.id || null,
        academicYear: formYear,
        semester: formSemester,
        program: formProgram,
        courseId: formCourseId,
        classId: formClassId.trim(),
        lecturer: formLecturer.trim(),
        schedule: formSchedule.trim(),
        classroom: formClassroom.trim(),
        capacity: formCapacity ? Number(formCapacity) : null,
        status: formStatus,
      };

      // Backend: create/update class offering
      const res = await apiClient.post(
        "/api/admin_class_offerings_save.php",
        payload
      );
      const data = res.data;

      if (!data || data.success !== true) {
        setFormError(data?.message || "Failed to save class offering.");
      } else {
        await fetchOfferings();
        setIsModalOpen(false);
      }
    } catch (err) {
      console.error("Error saving offering:", err);
      setFormError("Failed to save class offering.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (offering) => {
    try {
      await apiClient.post("/api/admin_class_offerings_toggle_status.php", {
        id: offering.id,
      });
      fetchOfferings();
    } catch (err) {
      console.error("Error toggling class status:", err);
      alert("Failed to toggle class status.");
    }
  };

  const handleViewStudents = (offering) => {
    // Chỗ này sau có thể chuyển sang trang list sinh viên của lớp
    alert(
      `Later this will show enrolled students for class ${offering.classId}.`
    );
  };

  const coursesForProgram = useMemo(() => {
    if (!formProgram) return courses;
    return courses.filter((c) => !c.program || c.program === formProgram);
  }, [courses, formProgram]);

  return (
    <div>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>Class Offerings</h1>
      <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 16 }}>
        Manage specific class sections for each course, including schedule,
        classroom, capacity and lecturer.
      </p>

      {error && (
        <p style={{ color: "red", fontSize: 13, marginBottom: 8 }}>{error}</p>
      )}
      {loading && (
        <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 8 }}>
          Loading class offerings...
        </p>
      )}

      {/* Filters */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 12,
          alignItems: "center",
        }}
      >
        <select
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          style={{ ...inputStyle, minWidth: 140 }}
        >
          <option value="">All years</option>
          {academicYears.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={filterSemester}
          onChange={(e) => setFilterSemester(e.target.value)}
          style={{ ...inputStyle, minWidth: 140 }}
        >
          <option value="">All semesters</option>
          {semesters.map((s) => (
            <option key={s} value={String(s)}>
              {s === "Summer" ? "Summer" : `Semester ${s}`}
            </option>
          ))}
        </select>

        <select
          value={filterProgram}
          onChange={(e) => setFilterProgram(e.target.value)}
          style={{ ...inputStyle, minWidth: 160 }}
        >
          <option value="">All programs</option>
          {programs.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search by class or course"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, minWidth: 220 }}
        />

        <div style={{ flexGrow: 1 }} />

        <button type="button" style={btnPrimary} onClick={openAddModal}>
          + Add class offering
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
        {filteredOfferings.length === 0 ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            {loading ? "Loading..." : "No class offerings found."}
          </p>
        ) : (
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
          >
            <thead>
              <tr>
                <th style={th}>Class ID</th>
                <th style={th}>Course code</th>
                <th style={th}>Course name</th>
                <th style={th}>Program</th>
                <th style={th}>Year / Semester</th>
                <th style={th}>Lecturer</th>
                <th style={th}>Schedule</th>
                <th style={th}>Room</th>
                <th style={th}>Enrolled / Capacity</th>
                <th style={th}>Status</th>
                <th style={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOfferings.map((o) => (
                <tr key={o.id || o.classId}>
                  <td style={td}>{o.classId}</td>
                  <td style={td}>{o.courseCode}</td>
                  <td style={td}>{o.courseName}</td>
                  <td style={td}>{o.program}</td>
                  <td style={td}>
                    {o.academicYear} –{" "}
                    {o.semester === "Summer"
                      ? "Summer"
                      : `Semester ${o.semester}`}
                  </td>
                  <td style={td}>{o.lecturer}</td>
                  <td style={td}>{o.schedule}</td>
                  <td style={td}>{o.classroom}</td>
                  <td style={td}>
                    {o.enrolled ?? 0}/{o.capacity ?? "-"}
                  </td>
                  <td style={td}>{o.status}</td>
                  <td style={td}>
                    <button
                      type="button"
                      style={smallBtn}
                      onClick={() => openEditModal(o)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      style={{
                        ...smallBtn,
                        marginLeft: 6,
                        borderColor:
                          o.status === "Open" ? "#dc2626" : "#16a34a",
                        color: o.status === "Open" ? "#dc2626" : "#16a34a",
                      }}
                      onClick={() => handleToggleStatus(o)}
                    >
                      {o.status === "Open" ? "Close" : "Re-open"}
                    </button>
                    <button
                      type="button"
                      style={{
                        ...smallBtn,
                        marginLeft: 6,
                        borderColor: "#2563eb",
                        color: "#2563eb",
                      }}
                      onClick={() => handleViewStudents(o)}
                    >
                      View students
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
              width: 640,
              background: "#ffffff",
              borderRadius: 10,
              padding: 20,
              boxShadow: "0 10px 25px rgba(15,23,42,0.35)",
            }}
          >
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>
              {editingOffering ? "Edit class offering" : "Add class offering"}
            </h2>

            {formError && (
              <p style={{ color: "red", fontSize: 13, marginBottom: 8 }}>
                {formError}
              </p>
            )}

            <form onSubmit={handleSaveOffering}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Academic year
                  </label>
                  <select
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  >
                    <option value="">Select year</option>
                    {academicYears.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Semester
                  </label>
                  <select
                    value={formSemester}
                    onChange={(e) => setFormSemester(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  >
                    <option value="">Select semester</option>
                    {semesters.map((s) => (
                      <option key={s} value={String(s)}>
                        {s === "Summer" ? "Summer" : `Semester ${s}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Program / Major
                  </label>
                  <select
                    value={formProgram}
                    onChange={(e) => setFormProgram(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  >
                    <option value="">Select program</option>
                    {programs.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Course
                  </label>
                  <select
                    value={formCourseId}
                    onChange={(e) => setFormCourseId(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  >
                    <option value="">Select course</option>
                    {coursesForProgram.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.courseCode} – {c.courseName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Class ID
                  </label>
                  <input
                    type="text"
                    value={formClassId}
                    onChange={(e) => setFormClassId(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                    placeholder="e.g. CS101-01"
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Lecturer
                  </label>
                  <input
                    type="text"
                    value={formLecturer}
                    onChange={(e) => setFormLecturer(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Schedule
                  </label>
                  <input
                    type="text"
                    value={formSchedule}
                    onChange={(e) => setFormSchedule(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                    placeholder="Mon, periods 1–3"
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Classroom
                  </label>
                  <input
                    type="text"
                    value={formClassroom}
                    onChange={(e) => setFormClassroom(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Capacity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formCapacity}
                    onChange={(e) => setFormCapacity(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, display: "block" }}>
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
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
                    minWidth: 120,
                  }}
                >
                  {isSaving
                    ? editingOffering
                      ? "Saving..."
                      : "Creating..."
                    : editingOffering
                    ? "Save class"
                    : "Create class"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
