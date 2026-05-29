/**
 * Authenticated API client
 */
const API = {
  getToken() {
    return localStorage.getItem(CONFIG.TOKEN_KEY);
  },

  setToken(token) {
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
  },

  clearAuth() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.ADMIN_KEY);
  },

  getAdmin() {
    try {
      return JSON.parse(localStorage.getItem(CONFIG.ADMIN_KEY) || "null");
    } catch {
      return null;
    }
  },

  setAdmin(user) {
    localStorage.setItem(CONFIG.ADMIN_KEY, JSON.stringify(user));
  },

  async request(path, options = {}) {
    const headers = { ...(options.headers || {}) };

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = headers["Content-Type"] || "application/json";
    }

    const token = this.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${CONFIG.API_URL}${path}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      this.clearAuth();
      window.location.reload();
    }

    if (!response.ok) {
      throw new Error(data.message || `Request failed (${response.status})`);
    }

    return data;
  },

  login(email, password) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getMe() {
    return this.request("/api/auth/me");
  },

  updatePassword(currentPassword, newPassword) {
    return this.request("/api/auth/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  getProjects() {
    return this.request("/api/projects");
  },

  createProject(body) {
    return this.request("/api/projects", { method: "POST", body: JSON.stringify(body) });
  },

  updateProject(id, body) {
    return this.request(`/api/projects/${id}`, { method: "PUT", body: JSON.stringify(body) });
  },

  deleteProject(id) {
    return this.request(`/api/projects/${id}`, { method: "DELETE" });
  },

  uploadImage(file) {
    const form = new FormData();
    form.append("image", file);
    return this.request("/api/upload", { method: "POST", body: form });
  },

  getContacts(params = "") {
    return this.request(`/api/contacts${params}`);
  },

  updateContact(id, status) {
    return this.request(`/api/contacts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  deleteContact(id) {
    return this.request(`/api/contacts/${id}`, { method: "DELETE" });
  },

  getAnalytics() {
    return this.request("/api/analytics/dashboard");
  },

  healthCheck() {
    return fetch(`${CONFIG.API_URL}/api/health`).then((r) => r.ok);
  },
};

window.API = API;
