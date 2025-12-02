// src/pages/admin/AdminOverviewPage.jsx
import React, { useEffect, useState } from "react";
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

export default function AdminOverviewPage() {
  // default fallback values (giữ nguyên cấu trúc cũ, nhưng bỏ Total enrollments)
  const [stats, setStats] = useState([
    { label: "Students registered this semester", value: 0 },
    { label: "Open class offerings", value: 0 },
    { label: "Classes ≥ 90% capacity", value: 0 },
  ]);

  // trạng thái chung của overview
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // trạng thái cho phần chi tiết "Open class offerings"
  const [showOpenClasses, setShowOpenClasses] = useState(false);
  const [openClasses, setOpenClasses] = useState([]);
  const [openClassesLoading, setOpenClassesLoading] = useState(false);
  const [openClassesError, setOpenClassesError] = useState("");

  // trạng thái cho phần chi tiết "Classes ≥ 90% capacity"
  const [showNearCapacity, setShowNearCapacity] = useState(false);
  const [nearCapacityClasses, setNearCapacityClasses] = useState([]);
  const [nearCapacityLoading, setNearCapacityLoading] = useState(false);
  const [nearCapacityError, setNearCapacityError] = useState("");

  // fetch số liệu tổng quan
  useEffect(() => {
    const fetchOverview = async () => {
      setError("");

      try {
        // Gọi PHP API: /api/admin_overview.php
        const res = await apiClient.get("/api/admin_overview.php");
        const data = res.data;

        if (data?.success) {
          // map dữ liệu từ backend, KHÔNG dùng totalEnrollments nữa
          setStats([
            {
              label: "Students registered this semester",
              value: data.stats?.studentsRegistered ?? 0,
            },
            {
              label: "Open class offerings",
              value: data.stats?.openClassOfferings ?? 0,
            },
            {
              label: "Classes ≥ 90% capacity",
              value: data.stats?.nearCapacityClasses ?? 0,
            },
          ]);
        } else {
          setError(data?.message || "Failed to load overview data.");
        }
      } catch (err) {
        console.error("Error loading admin overview:", err);
        setError("Failed to load overview data.");
      } finally {
        setLoading(false);
      }
    };

    // load lần đầu
    setLoading(true);
    fetchOverview();

    // auto refresh mỗi 10 giây để cập nhật số liệu khi có sinh viên đăng ký mới
    const intervalId = setInterval(fetchOverview, 10000);

    // cleanup khi rời trang
    return () => clearInterval(intervalId);
  }, []);

  // fetch danh sách lớp đang mở đăng ký
  const fetchOpenClasses = async () => {
    setOpenClassesError("");
    setOpenClassesLoading(true);

    try {
      // bạn cấu hình PHP API trả về danh sách lớp mở ở đây
      const res = await apiClient.get("/api/admin_open_classes.php");
      const data = res.data;

      if (data?.success) {
        setOpenClasses(data.classes || []);
      } else {
        setOpenClassesError(data?.message || "Failed to load open classes.");
      }
    } catch (err) {
      console.error("Error loading open classes:", err);
      setOpenClassesError("Failed to load open classes.");
    } finally {
      setOpenClassesLoading(false);
    }
  };

  // fetch danh sách lớp ≥ 90% capacity
  const fetchNearCapacityClasses = async () => {
    setNearCapacityError("");
    setNearCapacityLoading(true);

    try {
      // PHP API trả về danh sách lớp gần full
      const res = await apiClient.get("/api/admin_near_capacity_classes.php");
      const data = res.data;

      if (data?.success) {
        setNearCapacityClasses(data.classes || []);
      } else {
        setNearCapacityError(
          data?.message || "Failed to load near capacity classes."
        );
      }
    } catch (err) {
      console.error("Error loading near capacity classes:", err);
      setNearCapacityError("Failed to load near capacity classes.");
    } finally {
      setNearCapacityLoading(false);
    }
  };

  // xử lý click vào card "Open class offerings"
  const handleOpenClassesClick = () => {
    // chỉ hiển thị bảng Open classes, ẩn bảng Near capacity
    setShowOpenClasses(true);
    setShowNearCapacity(false);

    // chỉ gọi API lần đầu hoặc khi chưa có dữ liệu
    if (openClasses.length === 0 && !openClassesLoading) {
      fetchOpenClasses();
    }
  };

  // xử lý click vào card "Classes ≥ 90% capacity"
  const handleNearCapacityClick = () => {
    // chỉ hiển thị bảng Near capacity, ẩn bảng Open classes
    setShowNearCapacity(true);
    setShowOpenClasses(false);

    if (nearCapacityClasses.length === 0 && !nearCapacityLoading) {
      fetchNearCapacityClasses();
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>Registration Overview</h1>

      {loading && (
        <p style={{ marginBottom: 8, fontSize: 13, color: "#6b7280" }}>
          Loading overview data...
        </p>
      )}

      {error && (
        <p style={{ marginBottom: 8, fontSize: 13, color: "red" }}>{error}</p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))", // còn 3 ô
          gap: 16,
          marginBottom: 24,
        }}
      >
        {stats.map((s) => {
          const isOpenCard = s.label === "Open class offerings";
          const isNearCapacityCard = s.label === "Classes ≥ 90% capacity";

          return (
            <div
              key={s.label}
              onClick={
                isOpenCard
                  ? handleOpenClassesClick
                  : isNearCapacityCard
                  ? handleNearCapacityClick
                  : undefined
              }
              style={{
                background: "#ffffff",
                borderRadius: 8,
                padding: 16,
                boxShadow: "0 2px 6px rgba(15,23,42,0.08)",
                cursor:
                  isOpenCard || isNearCapacityCard ? "pointer" : "default",
                border:
                  (isOpenCard && showOpenClasses) ||
                  (isNearCapacityCard && showNearCapacity)
                    ? "1px solid #2563eb"
                    : "1px solid transparent",
                transition: "background 0.15s, transform 0.15s",
              }}
            >
              <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 6 }}>
                {s.label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 600 }}>{s.value}</div>

              {isOpenCard && (
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: "#2563eb",
                  }}
                >
                  Click to view open classes
                </div>
              )}

              {isNearCapacityCard && (
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: "#2563eb",
                  }}
                >
                  Click to view classes ≥ 90% capacity
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Phần chi tiết Open class offerings */}
      {showOpenClasses && (
        <div
          style={{
            background: "#ffffff",
            borderRadius: 8,
            padding: 16,
            marginBottom: 24,
          }}
        >
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>
            Open class offerings (current term)
          </h2>

          {openClassesLoading && (
            <p style={{ fontSize: 13, color: "#6b7280" }}>
              Loading open classes...
            </p>
          )}

          {openClassesError && (
            <p style={{ fontSize: 13, color: "red" }}>{openClassesError}</p>
          )}

          {!openClassesLoading && !openClassesError && (
            <table
              style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
            >
              <thead>
                <tr>
                  <th style={th}>Class ID</th>
                  <th style={th}>Course code</th>
                  <th style={th}>Course name</th>
                  <th style={th}>Capacity</th>
                  <th style={th}>Enrolled</th>
                  <th style={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {openClasses.length === 0 ? (
                  <tr>
                    <td style={td} colSpan={6}>
                      No open classes found.
                    </td>
                  </tr>
                ) : (
                  openClasses.map((cls) => (
                    <tr key={cls.classId || cls.id}>
                      <td style={td}>{cls.classId}</td>
                      <td style={td}>{cls.courseCode}</td>
                      <td style={td}>{cls.courseName}</td>
                      <td style={td}>{cls.capacity}</td>
                      <td style={td}>{cls.enrolled}</td>
                      <td style={td}>{cls.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Phần chi tiết Classes ≥ 90% capacity */}
      {showNearCapacity && (
        <div
          style={{
            background: "#ffffff",
            borderRadius: 8,
            padding: 16,
          }}
        >
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>
            Classes ≥ 90% capacity (current term)
          </h2>

          {nearCapacityLoading && (
            <p style={{ fontSize: 13, color: "#6b7280" }}>
              Loading near capacity classes...
            </p>
          )}

          {nearCapacityError && (
            <p style={{ fontSize: 13, color: "red" }}>{nearCapacityError}</p>
          )}

          {!nearCapacityLoading && !nearCapacityError && (
            <table
              style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
            >
              <thead>
                <tr>
                  <th style={th}>Class ID</th>
                  <th style={th}>Course code</th>
                  <th style={th}>Course name</th>
                  <th style={th}>Capacity</th>
                  <th style={th}>Enrolled</th>
                  <th style={th}>Fill rate</th>
                  <th style={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {nearCapacityClasses.length === 0 ? (
                  <tr>
                    <td style={td} colSpan={7}>
                      No classes found with ≥ 90% capacity.
                    </td>
                  </tr>
                ) : (
                  nearCapacityClasses.map((cls) => {
                    const fillRate =
                      cls.fillRate != null
                        ? cls.fillRate
                        : cls.capacity && cls.enrolled != null
                        ? Math.round((cls.enrolled / cls.capacity) * 100)
                        : null;

                    return (
                      <tr key={cls.classId || cls.id}>
                        <td style={td}>{cls.classId}</td>
                        <td style={td}>{cls.courseCode}</td>
                        <td style={td}>{cls.courseName}</td>
                        <td style={td}>{cls.capacity}</td>
                        <td style={td}>{cls.enrolled}</td>
                        <td style={td}>
                          {fillRate != null ? `${fillRate}%` : "-"}
                        </td>
                        <td style={td}>{cls.status}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
