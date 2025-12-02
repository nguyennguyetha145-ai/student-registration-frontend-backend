// src/services/enrollService.js

const ENROLLED_STORAGE_KEY = "ocr_enroll_history";

function loadHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ENROLLED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to load enroll history", e);
    return [];
  }
}

function saveHistory(list) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ENROLLED_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Failed to save enroll history", e);
  }
}

// Lấy toàn bộ lịch sử
export function getEnrollHistory() {
  return loadHistory();
}

// Lấy danh sách courseId đã đăng ký (để ẩn trên màn Enroll)
export function getEnrolledCourseIds() {
  return loadHistory().map((item) => item.courseId);
}

// Thêm bản ghi đăng ký mới cho 1 course
// Trả về danh sách history mới (đã cập nhật)
export function addEnrollRecord(course) {
  const history = loadHistory();

  // Nếu đã có trong lịch sử thì không thêm nữa
  if (history.some((item) => item.courseId === course.id)) {
    return history;
  }

  const now = new Date();

  const record = {
    courseId: course.id,
    code: course.code,
    name: course.name,
    status: "Đã đăng ký",
    enrolledAt: now.toISOString(),
  };

  const newHistory = [...history, record];
  saveHistory(newHistory);
  return newHistory;
}
