import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== "undefined" && error.response?.status === 401) {
      const requestUrl = error.config?.url || "";
      const isAuthRequest = /\/(login|register|signup)/i.test(requestUrl);

      if (!isAuthRequest && window.location.pathname !== "/login") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  }
);

const unwrap = (res) => res.data;

export const plansApi = {
  list: (year) =>
    api
      .get("/api/users/plans", year ? { params: { year } } : undefined)
      .then(unwrap),
  create: (payload) => api.post("/api/users/plans", payload).then(unwrap),
  update: (id, payload) =>
    api.put(`/api/users/plans/${id}`, payload).then(unwrap),
  remove: (id) => api.delete(`/api/users/plans/${id}`).then(unwrap),
};

export default api;