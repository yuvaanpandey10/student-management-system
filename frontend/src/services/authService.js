import api from "./api";

// Admin login
export const loginAdmin = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// Get authenticated admin profile
export const getAdminProfile = async () => {
  const response = await api.get("/admin/profile");
  return response.data;
};
