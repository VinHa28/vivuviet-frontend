import axiosClient from "@/lib/axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ===== Client (axios) =====

/** Tỉnh đang bật: [{ _id, code, name, shortDescription, banner, destinationCount }] */
export const getProvinces = async () => {
  const res = await axiosClient.get("/provinces");
  return res.data || [];
};

/** Điểm đến đã publish, lọc theo mã tỉnh nếu có: [{ _id, slug, name, province: { code, name } }] */
export const getPublishedDestinations = async (provinceCode) => {
  const res = await axiosClient.get("/destinations", {
    params: provinceCode ? { province: provinceCode } : undefined,
  });
  return res.data || [];
};

// ===== Server Component (fetch có cache) =====

async function fetchData(path, revalidate) {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} lỗi ${res.status}`);
  const body = await res.json();
  // Body không có `success` là định dạng cũ của backend (vd /destinations/<mã tỉnh>)
  return body?.success ? body.data : null;
}

/** Trang tỉnh: null nếu không có mã tỉnh này. Tỉnh đang ẩn có isActive=false. */
export const getProvinceServer = (code) => fetchData(`/provinces/${encodeURIComponent(code)}`, 300);

/** Trang điểm đến: null nếu không có hoặc chưa publish. */
export const getDestinationServer = (slug) =>
  fetchData(`/destinations/${encodeURIComponent(slug)}`, 300);

export const getProvincesServer = () => fetchData("/provinces", 3600);

export const getPublishedDestinationsServer = () => fetchData("/destinations", 3600);
