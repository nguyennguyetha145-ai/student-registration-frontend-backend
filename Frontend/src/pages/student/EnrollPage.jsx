// src/pages/student/EnrollPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import apiClient from "../../services/apiClient";

export default function EnrollPage() {
  // Faculty & major selection
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [selectedDept, setSelectedDept] = useState(""); // deptId = majorId

  const [availableClasses, setAvailableClasses] = useState([]);

  const [selectedCourseCode, setSelectedCourseCode] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrollLoading, setEnrollLoading] = useState(false);

  // ====== Load options (faculty, majors, classes) từ backend ======
  const fetchEnrollOptions = async () => {
    setError("");
    setLoading(true);
    try {
      const rawUser = localStorage.getItem("currentUser");
      const currentUser = rawUser ? JSON.parse(rawUser) : null;
      const regNo = currentUser?.regNo || "";

      // Backend trả về:
      // {
      //   success: true,
      //   faculties: [{ id, name }],
      //   departments: [{ id, facultyId, name }],
      //   classes: [
      //     {
      //       id, deptId, courseCode, courseName,
      //       credits, periods, courseType,
      //       semester, academicYear,
      //       lecturer, classroom, schedule,
      //       registeredStudents, maxStudents
      //     }
      //   ]
      // }
      const res = await apiClient.get("/api/enroll_options.php", {
        params: { regno: regNo },
      });
      const data = res.data;

      if (!data || data.success !== true) {
        setFaculties([]);
        setDepartments([]);
        setAvailableClasses([]);
        setError(data?.message || "Failed to load enrollment options.");
        return;
      }

      setFaculties(Array.isArray(data.faculties) ? data.faculties : []);
      setDepartments(Array.isArray(data.departments) ? data.departments : []);
      setAvailableClasses(Array.isArray(data.classes) ? data.classes : []);
    } catch (err) {
      console.error("Error loading enroll options:", err);
      setError("Failed to load enrollment options.");
      setFaculties([]);
      setDepartments([]);
      setAvailableClasses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollOptions();
  }, []);

  // majors theo faculty đang chọn
  const majorsForFaculty = useMemo(() => {
    if (!selectedFaculty) return [];
    return departments.filter((d) => d.facultyId === selectedFaculty);
  }, [departments, selectedFaculty]);

  // Course list for the main table:
  // one row per courseCode that still has at least one available class in this major.
  const coursesForDept = useMemo(() => {
    if (!selectedDept) return [];
    const map = new Map();
    availableClasses
      .filter((cls) => cls.deptId === selectedDept)
      .forEach((cls) => {
        if (!map.has(cls.courseCode)) {
          map.set(cls.courseCode, {
            courseCode: cls.courseCode,
            courseName: cls.courseName,
            credits: cls.credits,
            periods: cls.periods,
          });
        }
      });
    return Array.from(map.values());
  }, [availableClasses, selectedDept]);

  // All classes of the currently selected course (in this major)
  const classesForSelectedCourse = useMemo(() => {
    if (!selectedCourseCode || !selectedDept) return [];
    return availableClasses.filter(
      (cls) => cls.deptId === selectedDept && cls.courseCode === selectedCourseCode
    );
  }, [availableClasses, selectedDept, selectedCourseCode]);

  // Keep selectedCourseCode valid when major or available classes change
  useEffect(() => {
    if (!selectedCourseCode || !selectedDept) return;
    const stillExists = availableClasses.some(
      (cls) =>
        cls.deptId === selectedDept && cls.courseCode === selectedCourseCode
    );
    if (!stillExists) {
      setSelectedCourseCode(null);
      setSelectedClassId(null);
    }
  }, [availableClasses, selectedDept, selectedCourseCode]);

  // Auto-select first class when course or its class list changes
  useEffect(() => {
    if (classesForSelectedCourse.length === 0) {
      setSelectedClassId(null);
      return;
    }
    const exists = classesForSelectedCourse.some(
      (cls) => cls.id === selectedClassId
    );
    if (!exists) {
      setSelectedClassId(classesForSelectedCourse[0].id);
    }
  }, [classesForSelectedCourse, selectedClassId]);

  const selectedCourseInfo = selectedCourseCode
    ? coursesForDept.find((c) => c.courseCode === selectedCourseCode) || null
    : null;

  const selectedClass = selectedClassId
    ? classesForSelectedCourse.find((c) => c.id === selectedClassId) || null
    : null;

  const handleFacultyChange = (event) => {
    const newFaculty = event.target.value;
    setSelectedFaculty(newFaculty);
    // reset major & selections
    setSelectedDept("");
    setSelectedCourseCode(null);
    setSelectedClassId(null);
  };

  const handleDeptChange = (event) => {
    const newDept = event.target.value;
    setSelectedDept(newDept);
    setSelectedCourseCode(null);
    setSelectedClassId(null);
  };

  const handleSelectCourseRow = (courseCode) => {
    setSelectedCourseCode(courseCode);
    // selectedClassId will be set by useEffect
  };

  const handleSelectClassRow = (classId) => {
    setSelectedClassId(classId);
  };

  // ====== Enroll: gọi backend, không dùng mock/localStorage ======
  const handleEnroll = async () => {
    if (!selectedClass) return;

    setEnrollLoading(true);
    try {
      const rawUser = localStorage.getItem("currentUser");
      const currentUser = rawUser ? JSON.parse(rawUser) : null;
      const regNo = currentUser?.regNo || "";

      // Gọi PHP API để đăng ký:
      // POST /api/student_enroll.php
      // body: { regno, classId }
      // trả về: { success: true, message, enrollment, classes: [...] } (tuỳ bạn thiết kế)
      const res = await apiClient.post("/api/student_enroll.php", {
        regno: regNo,
        classId: selectedClass.id,
      });

      const data = res.data;
      if (!data || data.success !== true) {
        throw new Error(data?.message || "Failed to enroll the course.");
      }

      // Sau khi đăng ký thành công, reload lại options từ backend
      await fetchEnrollOptions();

      // Xoá lựa chọn để tránh hiển thị course vừa enrolled
      setSelectedCourseCode(null);
      setSelectedClassId(null);
      // Có thể show toast / alert nếu bạn muốn
      // alert(data.message || "Enrollment successful.");
    } catch (err) {
      console.error("Enroll failed:", err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to enroll the course.";
      alert(msg);
    } finally {
      setEnrollLoading(false);
    }
  };

  return (
    <div className="dashboard-wrapper">
      {/* Top bar */}
      <header className="login-topbar">
        <div className="login-brand">ONLINE COURSE REGISTRATION</div>
        <button
          className="login-topbar-home"
          onClick={() => {
            window.location.href = "/dashboard";
          }}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-main">
        <section className="enroll-card">
          <div className="enroll-header">
            <h2>ENROLL COURSES</h2>
          </div>

          {loading && (
            <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
              Loading available courses...
            </p>
          )}

          {error && (
            <p style={{ fontSize: 13, color: "red", marginBottom: 8 }}>
              {error}
            </p>
          )}

          {/* Faculty & Major selector */}
          <div className="enroll-filter-row">
            <label className="enroll-filter-label">
              Faculty
              <select
                className="enroll-filter-select"
                value={selectedFaculty}
                onChange={handleFacultyChange}
              >
                <option value="">Select a faculty</option>
                {faculties.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="enroll-filter-label" style={{ marginLeft: 24 }}>
              Major
              <select
                className="enroll-filter-select"
                value={selectedDept}
                onChange={handleDeptChange}
              >
                {!selectedFaculty ? (
                  <option value="">Please select a faculty first.</option>
                ) : (
                  <>
                    <option value="">Select a major</option>
                    {majorsForFaculty.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </label>
          </div>

          {/* Course list table */}
          <div className="enroll-table-wrapper">
            <table className="enroll-table">
              <thead>
                <tr>
                  <th className="col-stt">No.</th>
                  <th className="col-code">Course code</th>
                  <th>Course name</th>
                  <th className="col-credits">Credits</th>
                  <th className="col-periods">Periods</th>
                </tr>
              </thead>
              <tbody>
                {selectedDept === "" ? (
                  <tr>
                    <td colSpan={5}>Please select faculty and major first.</td>
                  </tr>
                ) : coursesForDept.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      {loading
                        ? "Loading courses..."
                        : "No available courses for this major."}
                    </td>
                  </tr>
                ) : (
                  coursesForDept.map((course, index) => (
                    <tr
                      key={course.courseCode}
                      onClick={() => handleSelectCourseRow(course.courseCode)}
                      className={
                        selectedCourseCode === course.courseCode
                          ? "row-selected"
                          : ""
                      }
                    >
                      <td>{index + 1}</td>
                      <td>{course.courseCode}</td>
                      <td>{course.courseName}</td>
                      <td>{course.credits}</td>
                      <td>{course.periods}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Course details with class list */}
          {selectedCourseInfo && selectedClass && (
            <section className="course-detail-card">
              <h3>Course details</h3>

              <div className="course-detail-columns">
                {/* Left: course info */}
                <table className="course-detail-table">
                  <tbody>
                    <tr>
                      <th>Course name</th>
                      <td>{selectedCourseInfo.courseName}</td>
                    </tr>
                    <tr>
                      <th>Course code</th>
                      <td>{selectedCourseInfo.courseCode}</td>
                    </tr>
                    <tr>
                      <th>Credits</th>
                      <td>{selectedCourseInfo.credits}</td>
                    </tr>
                    <tr>
                      <th>Course type</th>
                      <td>{selectedClass.courseType}</td>
                    </tr>
                    <tr>
                      <th>Lecturer</th>
                      <td>{selectedClass.lecturer}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Right: class info */}
                <table className="course-detail-table">
                  <tbody>
                    <tr>
                      <th>Semester (Year)</th>
                      <td>
                        Semester {selectedClass.semester} –{" "}
                        {selectedClass.academicYear}
                      </td>
                    </tr>
                    <tr>
                      <th>Classroom</th>
                      <td>{selectedClass.classroom}</td>
                    </tr>
                    <tr>
                      <th>Schedule</th>
                      <td>{selectedClass.schedule}</td>
                    </tr>
                    <tr>
                      <th>Registered / Capacity</th>
                      <td>
                        {selectedClass.registeredStudents}/
                        {selectedClass.maxStudents}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Table of all class sections for the selected course */}
              {classesForSelectedCourse.length > 1 && (
                <div className="course-classes-wrapper">
                  <h4>Available classes for this course</h4>
                  <table className="course-classes-table">
                    <thead>
                      <tr>
                        <th>Class</th>
                        <th>Semester (Year)</th>
                        <th>Classroom</th>
                        <th>Schedule</th>
                        <th>Registered / Capacity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classesForSelectedCourse.map((cls) => (
                        <tr
                          key={cls.id}
                          className={
                            cls.id === selectedClassId ? "row-selected" : ""
                          }
                          onClick={() => handleSelectClassRow(cls.id)}
                        >
                          <td>{cls.id}</td>
                          <td>
                            Semester {cls.semester} – {cls.academicYear}
                          </td>
                          <td>{cls.classroom}</td>
                          <td>{cls.schedule}</td>
                          <td>
                            {cls.registeredStudents}/{cls.maxStudents}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="course-detail-actions">
                <button
                  className="btn-primary enroll-submit-btn"
                  onClick={handleEnroll}
                  disabled={!selectedClass || enrollLoading}
                >
                  {enrollLoading ? "ENROLLING..." : "Enroll"}
                </button>
              </div>
            </section>
          )}

          <p className="enroll-note">
            Faculties, majors and classes are loaded from the backend. Enrollment
            actions are also sent to the backend &amp; database.
          </p>
        </section>
      </main>
    </div>
  );
}
