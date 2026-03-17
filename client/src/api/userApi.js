import axios from "axios";

const API_URL = "http://localhost:3000/api/users";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const registerUser = (data) => api.post("/register", data);
export const loginUser = (data) => api.post("/login", data);
export const logoutUser = () => api.post("/logout");
export const getUserProfile = () => api.get("/user-profile");
export const getAllUsers = (params) => api.get("/allusers", { params });
export const getAdmins = () => api.get("/admins");
export const forgotPassword = (email) =>
  api.post("/forgot-password", { email });
export const resetPassword = (token, password) =>
  api.post(`/reset-password/${token}`, { password });
