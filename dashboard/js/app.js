/**
 * Portfolio Admin — SPA router & pages
 */

const state = {
  projects: [],
  contacts: [],
  analytics: null,
  pendingDeleteId: null,
  selectedMessageId: null,
  charts: {},
};

const PAGE_META = {
  home: { title: "Dashboard", subtitle: "Overview" },
  analytics: { title: "Analytics", subtitle: "Traffic & insights" },
  projects: { title: "Projects", subtitle: "Manage portfolio work" },
  messages: { title: "Messages", subtitle: "All inquiries" },
  clients: { title: "Clients", subtitle: "Hire & booking requests" },
  settings: { title: "Settings", subtitle: "Account & API" },
};

// ===================================
// Utilities
// ===================================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function escapeHtml(str) {
  if (str == null) return "";
  const d = document.createElement("div");
  d.textContent = String(str);
  return d.innerHTML;
}

function parseTech(value) {
  if (!value?.trim()) return [];
  return value.split(",").map((t) => t.trim()).filter(Boolean);
}

function formatTech(arr) {
  return Array.isArray(arr) ? arr.join(", ") : "";
}

function showToast(type, title, message) {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<i class="fas fa-${type === "success" ? "check-circle" : "exclamation-circle"}"></i><div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(message)}</p></div>`;
  $("#toastContainer").appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

function openModal(id) {
  $(`#${id}`).classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal(id) {
  $(`#${id}`).classList.remove("active");
  document.body.style.overflow = "";
}

function setApiStatus(online) {
  const el = $("#apiStatus");
  el.classList.toggle("online", online);
  el.classList.toggle("offline", !online);
  el.querySelector("span:last-child").textContent = online ? "API online" : "API offline";
}

// ===================================
// Charts
// ===================================

function destroyChart(key) {
  if (state.charts[key]) {
    state.charts[key].destroy();
    delete state.charts[key];
  }
}

function makeChart(canvasId, type, labels, data, label = "Visits") {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  state.charts[canvasId] = new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data,
        borderColor: "#5fa3e8",
        backgroundColor: type === "line" ? "rgba(95,163,232,0.15)" : ["#5fa3e8", "#5ed9d1", "#ff7b7b", "#fbbf24", "#a78bfa", "#34d399"],
        fill: type === "line",
        tension: 0.4,
        borderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#94a3b8" } } },
      scales: type === "line" || type === "bar"
        ? {
            x: { ticks: { color: "#94a3b8" }, grid: { color: "#334155" } },
            y: { ticks: { color: "#94a3b8" }, grid: { color: "#334155" }, beginAtZero: true },
          }
        : {},
    },
  });
}

function chartFromAgg(agg, canvasId, type = "line") {
  const labels = (agg || []).map((d) => d._id);
  const data = (agg || []).map((d) => d.visits);
  makeChart(canvasId, type, labels, data);
}

function doughnutChart(items, canvasId) {
  const labels = (items || []).map((i) => i.name);
  const data = (items || []).map((i) => i.count);
  makeChart(canvasId, "doughnut", labels, data);
}

// ===================================
// Auth
// ===================================

async function handleLogin(e) {
  e.preventDefault();
  const email = $("#loginEmail").value.trim();
  const password = $("#loginPassword").value;
  $("#loginBtn").disabled = true;

  try {
    const res = await API.login(email, password);
    API.setToken(res.token);
    API.setAdmin(res.data);
    showApp();
    showToast("success", "Welcome", `Signed in as ${res.data.name}`);
  } catch (err) {
    showToast("error", "Login failed", err.message);
  } finally {
    $("#loginBtn").disabled = false;
  }
}

function logout() {
  API.clearAuth();
  $("#appView").classList.add("hidden");
  $("#loginView").classList.remove("hidden");
}

async function checkAuth() {
  if (!API.getToken()) return showLogin();

  try {
    const res = await API.getMe();
    API.setAdmin(res.data);
    showApp();
  } catch {
    showLogin();
  }
}

function showLogin() {
  $("#loginView").classList.remove("hidden");
  $("#appView").classList.add("hidden");
}

function showApp() {
  $("#loginView").classList.add("hidden");
  $("#appView").classList.remove("hidden");
  const admin = API.getAdmin();
  if (admin) {
    $("#adminName").textContent = admin.name;
  }
  $("#settingsApiUrl").textContent = CONFIG.API_URL;
  API.healthCheck().then(setApiStatus);
  navigate("home");
}

// ===================================
// Router
// ===================================

async function navigate(page) {
  $$(".nav-item[data-page]").forEach((el) => {
    el.classList.toggle("active", el.dataset.page === page);
  });
  $$(".page").forEach((el) => el.classList.remove("active"));
  $(`#page-${page}`)?.classList.add("active");

  const meta = PAGE_META[page] || PAGE_META.home;
  $("#pageTitle").textContent = meta.title;
  $("#pageSubtitle").textContent = meta.subtitle;
  $("#topbarSearch").classList.toggle("hidden", !["messages", "clients", "projects"].includes(page));

  if (page === "home") await loadHome();
  if (page === "analytics") await loadAnalytics();
  if (page === "projects") await loadProjects();
  if (page === "messages") await loadMessages();
  if (page === "clients") await loadClients();
}

// ===================================
// Home
// ===================================

async function loadHome() {
  try {
    const [analyticsRes, contactsRes] = await Promise.all([
      API.getAnalytics(),
      API.getContacts("?status=new"),
    ]);
    const a = analyticsRes.data.overview;
    state.analytics = analyticsRes.data;

    $("#homeStats").innerHTML = `
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-eye"></i></div><div><span class="stat-value">${a.totalVisits}</span><span class="stat-label">Total Visits</span></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-users"></i></div><div><span class="stat-value">${a.uniqueVisitors}</span><span class="stat-label">Unique Visitors</span></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-folder"></i></div><div><span class="stat-value">${a.totalProjects}</span><span class="stat-label">Projects</span></div></div>
      <div class="stat-card"><div class="stat-icon featured"><i class="fas fa-envelope"></i></div><div><span class="stat-value">${a.messagesCount}</span><span class="stat-label">Messages</span></div></div>
    `;

    chartFromAgg(analyticsRes.data.charts.weekly, "homeChart", "line");

    const top = analyticsRes.data.topProjects || [];
    $("#homeTopProjects").innerHTML = top.length
      ? top.map((p) => `<li><span>${escapeHtml(p.title)}</span><strong>${p.views} views</strong></li>`).join("")
      : "<li class='text-muted'>No project views yet</li>";

    const contacts = (await API.getContacts()).data.slice(0, 5);
    $("#homeRecentMessages").innerHTML = contacts.length
      ? contacts.map(renderMessageCard).join("")
      : "<p class='text-muted'>No messages yet</p>";

    const newCount = contactsRes.count || 0;
    const badge = $("#messagesBadge");
    if (newCount > 0) {
      badge.textContent = newCount;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  } catch (err) {
    showToast("error", "Dashboard", err.message);
  }
}

// ===================================
// Analytics page
// ===================================

async function loadAnalytics() {
  try {
    const res = await API.getAnalytics();
    const d = res.data;
    const o = d.overview;

    $("#analyticsStats").innerHTML = `
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-globe"></i></div><div><span class="stat-value">${o.totalVisits}</span><span class="stat-label">Portfolio Visits</span></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-user"></i></div><div><span class="stat-value">${o.uniqueVisitors}</span><span class="stat-label">Unique Visitors</span></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-mouse-pointer"></i></div><div><span class="stat-value">${o.projectViews}</span><span class="stat-label">Project Views</span></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-paper-plane"></i></div><div><span class="stat-value">${o.contactRequests}</span><span class="stat-label">Contact Requests</span></div></div>
      <div class="stat-card"><div class="stat-icon featured"><i class="fas fa-star"></i></div><div><span class="stat-value">${o.featuredProjects}</span><span class="stat-label">Featured Projects</span></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-calendar-day"></i></div><div><span class="stat-value">${o.visitsToday}</span><span class="stat-label">Visits Today</span></div></div>
    `;

    chartFromAgg(d.charts.daily, "dailyChart", "bar");
    chartFromAgg(d.charts.weekly, "weeklyChart", "line");
    chartFromAgg(d.charts.monthly, "monthlyChart", "line");
    doughnutChart(d.devices, "deviceChart");
    doughnutChart(d.browsers, "browserChart");
    doughnutChart(d.trafficSources, "sourceChart");

    $("#visitorsTable").innerHTML = (d.lastVisitors || [])
      .map(
        (v) => `<tr>
          <td><code>${escapeHtml(v.visitorId?.slice(0, 12))}…</code></td>
          <td>${escapeHtml(v.device)}</td>
          <td>${escapeHtml(v.browser)}</td>
          <td>${escapeHtml(v.source)}</td>
          <td>${new Date(v.createdAt).toLocaleString()}</td>
        </tr>`
      )
      .join("") || "<tr><td colspan='5'>No visitors yet</td></tr>";
  } catch (err) {
    showToast("error", "Analytics", err.message);
  }
}

// ===================================
// Projects
// ===================================

function buildProjectRow(p) {
  const tech = (p.technologies || []).slice(0, 3).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("");
  return `<tr data-id="${p._id}">
    <td><div class="project-cell"><img class="project-thumb" src="${escapeHtml(p.image)}" alt="" onerror="this.style.display='none'"><div class="project-meta"><h4>${escapeHtml(p.title)}</h4><p>${escapeHtml(p.description)}</p></div></div></td>
    <td><div class="tech-tags">${tech}</div></td>
    <td><span class="badge ${p.featured ? "badge-featured" : "badge-default"}">${p.featured ? "Featured" : "—"}</span></td>
    <td><div class="link-icons">
      <a href="${p.githubLink || "#"}" class="link-icon ${p.githubLink ? "" : "disabled"}" target="_blank"><i class="fab fa-github"></i></a>
      <a href="${p.liveLink || "#"}" class="link-icon ${p.liveLink ? "" : "disabled"}" target="_blank"><i class="fas fa-external-link-alt"></i></a>
    </div></td>
    <td><div class="action-btns">
      <button class="action-btn edit" data-action="edit-project" data-id="${p._id}"><i class="fas fa-pen"></i></button>
      <button class="action-btn delete" data-action="delete-project" data-id="${p._id}"><i class="fas fa-trash"></i></button>
    </div></td>
  </tr>`;
}

async function loadProjects() {
  $("#projectsLoading").classList.remove("hidden");
  $("#projectsTableWrap").classList.add("hidden");
  $("#projectsEmpty").classList.add("hidden");

  try {
    const res = await API.getProjects();
    state.projects = res.data || [];
    $("#projectsLoading").classList.add("hidden");

    if (!state.projects.length) {
      $("#projectsEmpty").classList.remove("hidden");
      return;
    }

    $("#projectsTableWrap").classList.remove("hidden");
    $("#projectsTableBody").innerHTML = state.projects.map(buildProjectRow).join("");
    $("#projectsCards").innerHTML = state.projects
      .map(
        (p) => `<article class="project-card-mobile"><h4>${escapeHtml(p.title)}</h4>
        <div class="action-btns"><button class="action-btn edit" data-action="edit-project" data-id="${p._id}"><i class="fas fa-pen"></i></button>
        <button class="action-btn delete" data-action="delete-project" data-id="${p._id}"><i class="fas fa-trash"></i></button></div></article>`
      )
      .join("");
  } catch (err) {
    $("#projectsLoading").classList.add("hidden");
    showToast("error", "Projects", err.message);
  }
}

function openProjectModal(editId) {
  $("#projectForm").reset();
  $("#imagePreview").classList.add("hidden");

  if (editId) {
    const p = state.projects.find((x) => x._id === editId);
    if (!p) return;
    $("#modalTitle").textContent = "Edit Project";
    $("#projectId").value = p._id;
    $("#title").value = p.title;
    $("#description").value = p.description;
    $("#image").value = p.image;
    $("#githubLink").value = p.githubLink || "";
    $("#liveLink").value = p.liveLink || "";
    $("#technologies").value = formatTech(p.technologies);
    $("#featured").checked = !!p.featured;
    updateImagePreview(p.image);
  } else {
    $("#modalTitle").textContent = "Add Project";
    $("#projectId").value = "";
  }
  openModal("projectModal");
}

function updateImagePreview(url) {
  if (!url) {
    $("#imagePreview").classList.add("hidden");
    return;
  }
  $("#previewImg").src = url;
  $("#imagePreview").classList.remove("hidden");
}

async function handleProjectSubmit(e) {
  e.preventDefault();
  const payload = {
    title: $("#title").value.trim(),
    description: $("#description").value.trim(),
    image: $("#image").value.trim(),
    githubLink: $("#githubLink").value.trim() || undefined,
    liveLink: $("#liveLink").value.trim() || undefined,
    technologies: parseTech($("#technologies").value),
    featured: $("#featured").checked,
  };
  const id = $("#projectId").value;
  $("#submitProjectBtn").disabled = true;

  try {
    if (id) {
      await API.updateProject(id, payload);
      showToast("success", "Updated", "Project saved");
    } else {
      await API.createProject(payload);
      showToast("success", "Created", "Project added");
    }
    closeModal("projectModal");
    await loadProjects();
  } catch (err) {
    showToast("error", "Save failed", err.message);
  } finally {
    $("#submitProjectBtn").disabled = false;
  }
}

async function handleImageUpload(file) {
  if (!file) return;
  try {
    const res = await API.uploadImage(file);
    $("#image").value = res.data.url;
    updateImagePreview(res.data.url);
    showToast("success", "Uploaded", "Image ready");
  } catch (err) {
    showToast("error", "Upload failed", err.message);
  }
}

// ===================================
// Messages & Clients
// ===================================

function renderMessageCard(c) {
  return `<article class="message-card" data-id="${c._id}">
    <div class="message-card-header">
      <strong>${escapeHtml(c.name)}</strong>
      <span class="badge ${c.status === "new" ? "badge-featured" : "badge-default"}">${c.status}</span>
    </div>
    <p class="message-email">${escapeHtml(c.email)}</p>
    <p class="message-preview">${escapeHtml(c.message?.slice(0, 120))}…</p>
    <div class="message-meta">
      <span><i class="fas fa-briefcase"></i> ${escapeHtml(c.service || "—")}</span>
      <span>${new Date(c.createdAt).toLocaleDateString()}</span>
    </div>
    <button class="btn btn-ghost btn-sm" data-action="view-message" data-id="${c._id}">View</button>
  </article>`;
}

async function loadMessages() {
  const status = $("#messageStatusFilter").value;
  const q = status ? `?status=${status}` : "";
  try {
    const res = await API.getContacts(q);
    state.contacts = res.data || [];
    const list = $("#messagesList");
    if (!state.contacts.length) {
      list.innerHTML = "";
      $("#messagesEmpty").classList.remove("hidden");
      return;
    }
    $("#messagesEmpty").classList.add("hidden");
    list.innerHTML = state.contacts.map(renderMessageCard).join("");
  } catch (err) {
    showToast("error", "Messages", err.message);
  }
}

async function loadClients() {
  try {
    const res = await API.getContacts();
    const clients = (res.data || []).filter((c) =>
      ["hire_modal", "booking"].includes(c.source)
    );
    const list = $("#clientsList");
    if (!clients.length) {
      list.innerHTML = "";
      $("#clientsEmpty").classList.remove("hidden");
      return;
    }
    $("#clientsEmpty").classList.add("hidden");
    list.innerHTML = clients.map(renderMessageCard).join("");
  } catch (err) {
    showToast("error", "Clients", err.message);
  }
}

async function openMessageDetail(id) {
  let c = state.contacts.find((x) => x._id === id);
  if (!c) {
    const res = await API.getContacts();
    c = res.data.find((x) => x._id === id);
  }
  if (!c) return;
  state.selectedMessageId = id;
  $("#messageDetail").innerHTML = `
    <p><strong>Name:</strong> ${escapeHtml(c.name)}</p>
    <p><strong>Email:</strong> <a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a></p>
    <p><strong>Phone:</strong> ${escapeHtml(c.phone || "—")}</p>
    <p><strong>Service:</strong> ${escapeHtml(c.service || "—")}</p>
    <p><strong>Budget:</strong> ${escapeHtml(c.budget || "—")}</p>
    <p><strong>Timeline:</strong> ${escapeHtml(c.timeline || "—")}</p>
    <div class="message-box">${escapeHtml(c.message)}</div>
  `;
  openModal("messageModal");
}

// ===================================
// Init
// ===================================

function initEvents() {
  $("#loginForm").addEventListener("submit", handleLogin);
  $("#logoutBtn").addEventListener("click", logout);

  $$(".nav-item[data-page]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(el.dataset.page);
      $("#sidebar").classList.remove("open");
    });
  });

  $("#sidebarToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

  $$("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.dataset.close));
  });

  $("#addProjectBtn").addEventListener("click", () => openProjectModal());
  $("#emptyAddBtn")?.addEventListener("click", () => openProjectModal());
  $("#projectForm").addEventListener("submit", handleProjectSubmit);

  $("#uploadImageBtn").addEventListener("click", () => $("#imageFile").click());
  $("#imageFile").addEventListener("change", (e) => handleImageUpload(e.target.files[0]));
  $("#image").addEventListener("input", (e) => updateImagePreview(e.target.value));

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === "edit-project") openProjectModal(id);
    if (action === "delete-project") {
      const p = state.projects.find((x) => x._id === id);
      state.pendingDeleteId = id;
      $("#deleteProjectName").textContent = p?.title || "";
      openModal("deleteModal");
    }
    if (action === "view-message") openMessageDetail(id);
  });

  $("#confirmDeleteBtn").addEventListener("click", async () => {
    if (!state.pendingDeleteId) return;
    try {
      await API.deleteProject(state.pendingDeleteId);
      showToast("success", "Deleted", "Project removed");
      closeModal("deleteModal");
      await loadProjects();
    } catch (err) {
      showToast("error", "Delete failed", err.message);
    }
  });

  $("#markReadBtn").addEventListener("click", async () => {
    if (!state.selectedMessageId) return;
    try {
      await API.updateContact(state.selectedMessageId, "read");
      showToast("success", "Updated", "Marked as read");
      closeModal("messageModal");
      await loadMessages();
    } catch (err) {
      showToast("error", "Error", err.message);
    }
  });

  $("#deleteMessageBtn").addEventListener("click", async () => {
    if (!state.selectedMessageId) return;
    try {
      await API.deleteContact(state.selectedMessageId);
      showToast("success", "Deleted", "Message removed");
      closeModal("messageModal");
      await loadMessages();
    } catch (err) {
      showToast("error", "Error", err.message);
    }
  });

  $("#messageStatusFilter").addEventListener("change", loadMessages);

  $("#searchInput")?.addEventListener("input", async (e) => {
    const q = e.target.value.trim();
    const page = $(".nav-item.active")?.dataset.page;
    if (page === "messages" || page === "clients") {
      const param = q ? `?search=${encodeURIComponent(q)}` : "";
      const res = await API.getContacts(param);
      state.contacts = res.data || [];
      const list = page === "messages" ? $("#messagesList") : $("#clientsList");
      list.innerHTML = state.contacts.map(renderMessageCard).join("");
    }
  });

  $("#passwordForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await API.updatePassword($("#currentPassword").value, $("#newPassword").value);
      showToast("success", "Password", "Updated successfully");
      e.target.reset();
    } catch (err) {
      showToast("error", "Password", err.message);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initEvents();
  checkAuth();
});
