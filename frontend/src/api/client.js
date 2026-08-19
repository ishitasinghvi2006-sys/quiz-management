import axios from "axios";

// Central axios instance — every API call in the app goes through
// this, so auth headers / base URL only need to be set in one place.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

export default api;
