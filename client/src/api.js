import axios from "axios";

export const backendConfigured = import.meta.env.DEV || Boolean(import.meta.env.VITE_API_URL);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export function getErrorMessage(error) {
  return error.response?.data?.error || "Something went wrong. Please try again.";
}

export default api;
