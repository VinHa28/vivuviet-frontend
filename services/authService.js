import axiosClient from "@/lib/axios";

/**
 * Gọi API login
 * @param {Object} data { email, password }
 */
export const login = async (data) => {
  const res = await axiosClient.post("/auth/login", data);

  const { token, user } = res.data || res;
  saveSession(token, user);
  return user;
};

/**
 * Gọi API register partner
 * @param {Object} data { email, password, businessName, phone, website, fanpage, partnerTier }
 */
export const registerPartner = async (data) => {
  const res = await axiosClient.post("/auth/register-partner", data);
  return res;
};

export const saveSession = (token, user) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", token);
    localStorage.setItem("user", JSON.stringify(user));
  }
};

export const logout = (redirectTo = "/") => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    window.location.href = redirectTo;
  }
};

export const getCurrentUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const updateUserInStorage = (userData) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(userData));
  }
};
