import axios from "axios";

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 10000,
});

// Upload ảnh lên Cloudinary qua backend có thể lâu hơn 10s (nhiều ảnh gallery).
export const UPLOAD_TIMEOUT = 60000;

// Gửi FormData: phải đặt multipart, nếu không axios sẽ chuyển FormData thành JSON
// vì header mặc định của client là application/json.
export const multipartConfig = {
  headers: { "Content-Type": "multipart/form-data" },
  timeout: UPLOAD_TIMEOUT,
};

/* ================= REQUEST INTERCEPTOR ================= */
axiosClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/* ================= RESPONSE INTERCEPTOR ================= */
// Trả thẳng body ({ success, message, data }) và reject với { message, errors? }
axiosClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      // Handle unauthorized - token invalid or expired
      if (status === 401 && typeof window !== "undefined") {
        const url = error.config?.url || "";
        const isLoginRequest =
          url.includes("/auth/login") || url.includes("/admin/login");

        if (!isLoginRequest) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
          const inAdmin = window.location.pathname.startsWith("/admin");
          window.location.href = inAdmin ? "/admin/login" : "/";
        }
      }

      return Promise.reject(
        data && typeof data === "object"
          ? { ...data, status, message: data.message || "Yêu cầu thất bại" }
          : { status, message: "Yêu cầu thất bại" },
      );
    }

    // Network error
    if (error.code === "ECONNABORTED") {
      return Promise.reject({
        message: "Máy chủ phản hồi quá lâu, vui lòng thử lại.",
      });
    }

    return Promise.reject({
      message: "Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      originalError: error.message,
    });
  },
);

export default axiosClient;
