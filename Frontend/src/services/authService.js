// src/services/authService.js
import apiClient from "./apiClient";

const authService = {
  // ---- Student login ----
  async loginStudent(regNo, password) {
    const response = await apiClient.post("/login_student.php", {
      // gửi nhiều biến thể để khớp với PHP
      regno: regNo,
      StudentRegno: regNo,
      regNo: regNo,
      studentRegno: regNo,
      studentregno: regNo,
      password,
    });

    let raw = response.data;
    console.log("loginStudent raw response:", raw);

    // Nếu backend trả về HTML + JSON => cố gắng bóc JSON ra
    let data = raw;
    if (typeof raw === "string") {
      const firstBrace = raw.indexOf("{");
      if (firstBrace !== -1) {
        const jsonPart = raw.slice(firstBrace);
        try {
          data = JSON.parse(jsonPart);
        } catch (e) {
          console.error("Cannot parse JSON from login_student.php:", e);
          // để data vẫn là string, sẽ đi vào nhánh throw bên dưới
        }
      }
    }

    // 1. Backend có báo lỗi rõ ràng không?
    const explicitFail =
      data &&
      (data.success === false ||
        data.success === "false" ||
        data.success === 0 ||
        data.success === "0" ||
        data.status === "error");

    // 2. Lấy object student
    let student =
      data?.student ||
      data?.Student ||
      data?.user ||
      data?.studentData ||
      null;

    // 3. Nếu không có field riêng, thử coi chính `data` là record sinh viên
    if (!student && data && typeof data === "object") {
      if (
        data.StudentRegno ||
        data.studentRegno ||
        data.studentregno ||
        data.regno ||
        data.regNo ||
        data.studentName ||
        data.fullName ||
        data.department
      ) {
        student = data;
      }
    }

    // 4. Nếu fail hoặc không thấy record hợp lệ → báo lỗi gọn
    if (explicitFail || !student) {
      throw new Error(
        data?.message || "Student login failed. Please check Reg no / password."
      );
    }

    return student;
  },

  // ---- Admin login ----
  async loginAdmin(usernameOrRegNo, password) {
    const response = await apiClient.post("/login_admin.php", {
      username: usernameOrRegNo,
      password,
    });

    const data = response.data;

    if (!data || data.success !== true || !data.admin) {
      throw new Error(data?.message || "Admin login failed");
    }

    return data.admin;
  },

  // ---- Change password (student) ----
  async changePassword(regNo, oldPassword, newPassword) {
    const response = await apiClient.post("/change_password.php", {
      regno: regNo,
      oldPassword,
      newPassword,
    });

    const data = response.data;

    if (!data || data.success !== true) {
      throw new Error(data?.message || "Change password failed");
    }

    return data;
  },
};

export default authService;
