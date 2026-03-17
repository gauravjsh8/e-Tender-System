import axios from "axios";

const API_URL = "http://localhost:3000/api";

export const submitBid = (tenderId, data, token) =>
  axios.post(`${API_URL}/bids/${tenderId}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const getBidsForTender = (tenderId, token) =>
  axios.get(`${API_URL}/bids/${tenderId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
