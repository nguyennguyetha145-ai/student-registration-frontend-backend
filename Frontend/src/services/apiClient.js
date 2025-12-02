// src/services/apiClient.js
import axios from "axios";

const apiClient = axios.create({
  // PHP server đang chạy ở: php -S localhost:8000
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
});

export default apiClient;
