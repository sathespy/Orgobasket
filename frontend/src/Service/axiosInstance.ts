import axios from "axios";
import { jwtDecode } from "jwt-decode";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://orgobasket.com/backend",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/**
 * ✅ Validate JWT Token
 */
const isTokenValid = (token: string) => {
  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000; // seconds
    return decoded.exp && decoded.exp > currentTime;
  } catch {
    return false;
  }
};

/**
 * ✅ Request Interceptor — Attach Token Automatically
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && isTokenValid(token)) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * ✅ Response Interceptor — Handle Expired or Invalid Token
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem("token");

      // If expired or invalid, clear storage & redirect
      if (token && !isTokenValid(token)) {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("email");
        window.location.href = "/login"; // direct redirect to login
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
