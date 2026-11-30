import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000/api/v2" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cp_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("cp_token");
      localStorage.removeItem("cp_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
  updateMe: (data) => api.put("/auth/me", data),
};

// ── Complaints ────────────────────────────────────────────────────────────────
export const complaintsAPI = {
  submit: (data) => api.post("/complaints", data),
  list: (params) => api.get("/complaints", { params }),
  get: (id) => api.get(`/complaints/${id}`),
  updateStatus: (id, data) => api.put(`/complaints/${id}/status`, data),
  updateTrust: (id, data) => api.put(`/complaints/${id}/trust`, data),
  assignDepartment: (id, data) => api.put(`/complaints/${id}/assign/department`, data),
  assignOfficer: (id, data) => api.post(`/complaints/${id}/assign/officer`, data),
  assignWorker: (id, data) => api.post(`/complaints/${id}/assign/worker`, data),
  history: (id) => api.get(`/complaints/${id}/history`),
  uploadImage: (id, formData) => api.post(`/complaints/${id}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
  uploadEvidence: (id, formData) => api.post(`/complaints/${id}/evidence`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  citizen: () => api.get("/dashboard/citizen"),
  officer: () => api.get("/dashboard/officer"),
  worker: () => api.get("/dashboard/worker"),
  admin: () => api.get("/dashboard/admin"),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: () => api.get("/notifications"),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put("/notifications/read-all"),
};

// ── Departments ───────────────────────────────────────────────────────────────
export const departmentsAPI = {
  list: () => api.get("/departments"),
  create: (data) => api.post("/departments", data),
  update: (id, data) => api.put(`/departments/${id}`, data),
};

// ── Users (Admin) ─────────────────────────────────────────────────────────────
export const usersAPI = {
  list: () => api.get("/users"),
  listFieldworkers: () => api.get("/users/fieldworkers"),
  get: (id) => api.get(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role`, null, { params: { role } }),
  deactivate: (id) => api.put(`/users/${id}/deactivate`),
  activate: (id) => api.put(`/users/${id}/activate`),
  assignDepartment: (id, department_id) => api.put(`/users/${id}/department`, null, { params: { department_id } }),
};

// ── GIS ───────────────────────────────────────────────────────────────────────
export const gisAPI = {
  markers: (params) => api.get("/gis/markers", { params }),
};

// ── Audit ─────────────────────────────────────────────────────────────────────
export const auditAPI = {
  list: (params) => api.get("/audit", { params }),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiAPI = {
  scpi: (data) => api.post("/ai/scpi", data),
  civictrust: (data) => api.post("/ai/civictrust", data),
};

// ── Assignments ───────────────────────────────────────────────────────────────
export const assignmentsAPI = {
  updateStatus: (id, status) => api.put(`/assignments/${id}/status`, { status }),
};

export default api;
