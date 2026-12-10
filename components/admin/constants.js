// Nhãn + màu dùng chung cho các trang admin

export const PARTNER_STATUS = {
  pending: { color: "warning", text: "Chờ duyệt" },
  active: { color: "success", text: "Đang hoạt động" },
  rejected: { color: "error", text: "Từ chối" },
  inactive: { color: "default", text: "Tạm dừng" },
};

export const REVIEW_STATUS = {
  pending: { color: "warning", text: "Chờ duyệt" },
  approved: { color: "success", text: "Đã duyệt" },
  rejected: { color: "error", text: "Từ chối" },
  pending_update: { color: "processing", text: "Chờ duyệt cập nhật" },
};

export const PARTNER_TIERS = {
  basic: { label: "Cơ bản", color: "#6b7280" },
  standard: { label: "Nâng cao", color: "#f59e0b" },
  premium: { label: "Chiến lược", color: "#a5190e" },
};

export const SERVICE_TYPES = {
  tour: "Tour",
  hotel: "Khách sạn",
  homestay: "Homestay",
  restaurant: "Nhà hàng",
  transport: "Vận chuyển",
  experience: "Trải nghiệm",
  other: "Khác",
};

export const EVENT_STATUS = {
  upcoming: { color: "blue", text: "Sắp diễn ra" },
  active: { color: "green", text: "Đang diễn ra" },
  ended: { color: "default", text: "Đã kết thúc" },
};

// Tính trạng thái sự kiện theo ngày hiện tại (giá trị lưu trong DB có thể đã cũ)
export const getEventStatus = (event, now = new Date()) => {
  if (now < new Date(event.startDate)) return "upcoming";
  if (now > new Date(event.endDate)) return "ended";
  return "active";
};

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

export const formatPrice = (value) =>
  value ? `${Number(value).toLocaleString("vi-VN")}đ` : "—";
