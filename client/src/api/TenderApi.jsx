// src/api/tenderApi.js
import axios from "axios";

const API_URL = "http://localhost:3000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const registerTender = (data, token) =>
  api.post("/tenders", data, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const fetchTenders = () => api.get("/tenders");

export const fetchTenderById = (id) => api.get(`/tenders/${id}`);

export const updateTender = (id, data, token) =>
  api.put(`/tenders/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const deleteTender = (id, token) =>
  api.delete(`/tenders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
