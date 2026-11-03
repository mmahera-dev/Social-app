import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export function getErrorMessage(error) {
  return error.response?.data?.error || "Something went wrong. Please try again.";
}

export default api;
