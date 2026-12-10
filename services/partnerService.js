import axiosClient, { multipartConfig } from "@/lib/axios";

export const getMyPartnerRequest = async () => {
  const res = await axiosClient.get("/partners/my-request");
  return res.data || res;
};

export const getCurrentUserFromServer = async () => {
  const res = await axiosClient.get("/auth/me");
  return res.data || res;
};

export const getAllPartnerPremium = async () => {
  const res = await axiosClient.get("/users/premium");
  return res.data || res;
};

// axiosClient trả body { success, message, data } và reject với { message }

export const createPartnerServiceApi = (serviceData) =>
  axiosClient.post("/services", serviceData, multipartConfig);

export const deleteService = (id) => axiosClient.delete(`/services/${id}`);

export const updateService = (id, data) =>
  axiosClient.put(`/services/${id}`, data, multipartConfig);

export const getMyServicesApi = async () => {
  const res = await axiosClient.get("/services/my-services");
  return res.data;
};

export const createPartnerPost = (formData) =>
  axiosClient.post("/posts", formData, multipartConfig);

export const updatePartnerPost = (id, formData) =>
  axiosClient.put(`/posts/${id}`, formData, multipartConfig);

export const deletePartnerPost = (id) => axiosClient.delete(`/posts/${id}`);

export const getPartnerPosts = () => axiosClient.get("/posts/partner-posts");

/** formData: businessName, phone, website, fanpage, logo (file, tùy chọn) */
export const updateMyProfile = (formData) =>
  axiosClient.put("/users/profile", formData, multipartConfig);
