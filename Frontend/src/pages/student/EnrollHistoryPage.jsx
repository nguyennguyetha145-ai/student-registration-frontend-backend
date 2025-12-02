// src/pages/student/EnrollHistoryPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import apiClient from "../../services/apiClient";

export default function EnrollHistoryPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEnrollments = async () => {
    setError("");
    setLoading(true);

    try {
      // Lấy regno từ currentUser trong localStorage
      const storedUser = localStorage.getItem("currentUser");
      if (!storedUser) {
        setEnrollments([]);
        setError("You are not logged in.");
        setLoading(false);
        return;
      }

      const parsed = JSON.parse(storedUser);
      const regNo =
        parsed.regNo ||
        parsed.StudentRegno ||
        parsed.studentRegNo ||
        parsed.username;

      if (!regNo) {
        setEnrollments([]);
        setError("Missing student registration number.");
        setLoading(false);
        return;
      }

      // Gọi backend lấy lịch sử đăng ký cho đúng sinh viên
      const res = await apiClient.get("/api/student_enrollments.php", {
        params: { regno: regNo },
      });
      const data = res.data;

      if (data?.success && Array.isArray(data.enrollments)) {
        // Nếu backend vẫn trả "Cancelled" thì loại bỏ
        const cleaned = data.enrollments.filter(
          (item) => item.status !== "Cancelled"
        );
        setEnrollments(cleaned);
      } else {
        setEnrollments([]);
        setError(data?.message || "Failed to load enrollments.");
      }
    } catch (err) {
      console.error("Error loading enrollments:", err);
      setError("Failed to load enrollments.");
      setEnrollments([]);
    } finally {
      setLoading(false);
    }
  };

  // Load enroll history từ backend
  useEffect(() => {
    fetchEnrollments();
  }, []);

  // Helper: tính trạng thái mới dựa trên ngày đăng ký + 7 ngày
  const computeStatusWithLockRule = (enrollment) => {
    let baseStatus = enrollment.status || "Enrolled";

    if (
      baseStatus === "Enrolled" &&
      enrollment.enrollmentDate &&
      typeof enrollment.enrollmentDate === "string"
    ) {
      // enrollmentDate dạng dd/mm/yyyy (backend nên trả đúng format này)
      const parts = enrollment.enrollmentDate.split("/");
      if (parts.length === 3) {
        const [dayStr, monthStr, yearStr] = parts;
        const day = Number(dayStr);
        const month = Number(monthStr);
        const year = Number(yearStr);
        if (!Number.isNaN(day) && !Number.isNaN(month) && !Number.isNaN(year)) {
          const enrolledDate = new Date(year, month - 1, day);
          const lockDate = new Date(enrolledDate);
          lockDate.setDate(lockDate.getDate() + 7);

          const today = new Date();
          if (today >= lockDate) {
            baseStatus = "Locked";
          }
        }
      }
    }

    return baseStatus;
  };

  // ✅ xử lý hủy đăng ký (gọi backend, không dùng localStorage)
  const handleCancel = async (classId) => {
    const enrollmentToCancel = enrollments.find((e) => e.classId === classId);
    if (!enrollmentToCancel) return;

    const effectiveStatus = computeStatusWithLockRule(enrollmentToCancel);
    // Nếu đã Locked (quá 7 ngày) thì KHÔNG cho hủy
    if (effectiveStatus !== "Enrolled") {
      return;
    }

    try {
      // Lấy lại regno để gửi cho backend khi hủy
      const storedUser = localStorage.getItem("currentUser");
      if (!storedUser) {
        alert("You are not logged in.");
        return;
      }

      const parsed = JSON.parse(storedUser);
      const regNo =
        parsed.regNo ||
        parsed.StudentRegno ||
        parsed.studentRegNo ||
        parsed.username;

      if (!regNo) {
        alert("Missing student registration number.");
        return;
      }

      const res = await apiClient.post("/api/student_cancel_enrollment.php", {
        regno: regNo,
        classId,
      });
      const data = res.data;

      if (data?.success) {
        // Cách 1: backend trả enrollments mới
        if (Array.isArray(data.enrollments)) {
          const cleaned = data.enrollments.filter(
            (item) => item.status !== "Cancelled"
          );
          setEnrollments(cleaned);
        } else {
          // Cách 2: không trả list, mình tự filter local
          setEnrollments((prev) =>
            prev.filter((item) => item.classId !== classId)
          );
        }
      } else {
        alert(data?.message || "Failed to cancel enrollment.");
      }
    } catch (err) {
      console.error("Error cancelling enrollment:", err);
      alert("Failed to cancel enrollment.");
    }
  };

  // Group lịch sử theo Semester + Academic year
  const groupedBySemester = useMemo(() => {
    const map = new Map();

    enrollments.forEach((enr) => {
      const label = `Semester ${enr.semester} – ${enr.academicYear}`;
      if (!map.has(label)) {
        map.set(label, []);
      }
      map.get(label).push(enr);
    });

    // Trả về dạng [ [label, items], ... ]
    return Array.from(map.entries());
  }, [enrollments]);

  return (
    <div className="dashboard-wrapper">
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
        <section className="history-card">
          <h2 className="history-title">ENROLL HISTORY</h2>

          {loading && (
            <p
              style={{
                fontSize: 13,
                color: "#6b7280",
                marginBottom: 8,
              }}
            >
              Loading enrollments...
            </p>
          )}

          {error && (
            <p
              style={{
                fontSize: 13,
                color: "#b91c1c",
                marginBottom: 8,
              }}
            >
              {error}
            </p>
          )}

          {enrollments.length === 0 && !loading ? (
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th className="col-stt">No.</th>
                    <th>Course name</th>
                    <th>Course code</th>
                    <th>Enrollment date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={5} className="history-empty">
                      No enrollments yet.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            groupedBySemester.map(([semesterLabel, items]) => (
              <div key={semesterLabel} className="history-semester-block">
                <p className="history-subtitle">{semesterLabel}</p>
                <div className="history-table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th className="col-stt">No.</th>
                        <th>Course name</th>
                        <th>Course code</th>
                        <th>Enrollment date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => {
                        const effectiveStatus =
                          computeStatusWithLockRule(item);
                        return (
                          <tr key={item.classId}>
                            <td>{index + 1}</td>
                            <td>{item.courseName}</td>
                            <td>{item.courseCode}</td>
                            <td>{item.enrollmentDate}</td>
                            <td>
                              {effectiveStatus === "Enrolled" ? (
                                <button
                                  className="history-cancel-btn"
                                  onClick={() => handleCancel(item.classId)}
                                >
                                  Cancel
                                </button>
                              ) : (
                                effectiveStatus
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
