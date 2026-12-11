import axiosClient, { multipartConfig } from "@/lib/axios";

/*
 * API cho khu vực /admin. axiosClient đã bóc response.data nên mỗi hàm nhận
 * body { success, message, data } và trả phần dữ liệu trang cần.
 */

// ===== Auth =====
export const adminLogin = async (email, password) => {
  const res = await axiosClient.post("/admin/login", { email, password });
  return res.data; // { token, user }
};

// ===== Stats =====
export const getAdminStats = async () => {
  const res = await axiosClient.get("/admin/stats");
  return res.data;
};

// ===== Notifications =====
export const getNotifications = async () => {
  const res = await axiosClient.get("/notifications");
  return res.data; // { notifications, unreadCount }
};

export const markNotificationRead = (id) =>
  axiosClient.patch(`/notifications/${id}/read`);

export const markAllNotificationsRead = () =>
  axiosClient.patch("/notifications/read-all");

// ===== Partners =====
export const getAllPartners = async () => {
  const res = await axiosClient.get("/admin/partners");
  return res.data;
};

export const getPartnerDetails = async (id) => {
  // Endpoint trả thẳng { partner, services, posts, statistics }
  return axiosClient.get(`/admin/partners/${id}`);
};

/** status: active | rejected | inactive */
export const updatePartnerStatus = async (userId, status, rejectionReason = "") => {
  return axiosClient.patch(`/admin/partners/update-status/${userId}`, {
    status,
    rejectionReason,
  });
};

// ===== Services =====
/** params: { status, type, search, page, limit } → { data, pagination } */
export const getServices = async (params = {}) => {
  return axiosClient.get("/admin/services", { params });
};

/** status: approved | rejected */
export const updateServiceStatus = (id, status, rejectionReason = "") =>
  axiosClient.patch(`/admin/services/${id}/status`, { status, rejectionReason });

/** flags: { isFeatured?, isPriority? } */
export const updateServiceFlags = (id, flags) =>
  axiosClient.patch(`/admin/services/${id}/flags`, flags);

export const deleteService = (id) => axiosClient.delete(`/services/${id}`);

// ===== Posts =====
export const getAllPosts = async () => {
  // Endpoint trả thẳng mảng bài viết
  return axiosClient.get("/admin/posts");
};

export const createPost = (formData) =>
  axiosClient.post("/admin/posts", formData, multipartConfig);

export const updatePost = (id, formData) =>
  axiosClient.put(`/admin/posts/${id}`, formData, multipartConfig);

export const deletePost = (id) => axiosClient.delete(`/admin/posts/${id}`);

/** status: approved | rejected */
export const updatePostStatus = (id, status, rejectionReason = "") =>
  axiosClient.patch(`/admin/posts/${id}/status`, { status, rejectionReason });

// ===== Provinces (34 tỉnh, chỉ sửa nội dung / bật tắt / banner) =====
/** [{ _id, code, name, shortDescription, banner, isActive, destinationCount, publishedDestinationCount }] */
export const getProvinces = async () => {
  const res = await axiosClient.get("/admin/provinces");
  return res.data || [];
};

export const updateProvince = (code, data) =>
  axiosClient.patch(`/admin/provinces/${code}`, data);

export const updateProvinceBanner = (code, file) => {
  const formData = new FormData();
  formData.append("bannerImage", file);
  return axiosClient.put(`/admin/provinces/${code}/banner`, formData, multipartConfig);
};

// ===== Destinations (điểm đến thuộc tỉnh) =====
/** params: { province, status, search } → [{ ..., province: { _id, code, name, isActive }, postCount, serviceCount }] */
export const getDestinations = async (params) => {
  const res = await axiosClient.get("/admin/destinations", { params });
  return res.data || [];
};

/** formData: name, slug, province, status, shortDescription, bannerImage, galleryImages[] */
export const createDestination = (formData) =>
  axiosClient.post("/admin/destinations", formData, multipartConfig);

/** formData như trên + keepGallery (JSON mảng URL ảnh cũ giữ lại) */
export const updateDestination = (id, formData) =>
  axiosClient.put(`/admin/destinations/${id}`, formData, multipartConfig);

export const deleteDestination = (id) => axiosClient.delete(`/admin/destinations/${id}`);

// ===== Events =====
export const getEvents = async () => {
  const res = await axiosClient.get("/events", { params: { isActive: "all" } });
  return res.data || [];
};

export const createEvent = (formData) =>
  axiosClient.post("/events", formData, multipartConfig);

export const updateEvent = (id, formData) =>
  axiosClient.put(`/events/${id}`, formData, multipartConfig);

/** Backend xóa mềm (isActive = false) */
export const deleteEvent = (id) => axiosClient.delete(`/events/${id}`);
