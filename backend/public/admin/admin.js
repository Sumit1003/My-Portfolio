// =========================================
// CONFIGURATION
// =========================================
const API_BASE_URL =
  window.location.port === "5500" || window.location.port === "5501"
    ? "http://localhost:5000/api"
    : window.location.origin + "/api";

// State Management
let token = localStorage.getItem("adminToken") || null;
let currentPage = 1;
let currentFilters = {};
let currentMessageId = null;

// DOM Elements
const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("admin-login-form");
const loginError = document.getElementById("login-error");
const adminKeyInput = document.getElementById("admin-key");

const sidebar = document.querySelector(".sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const logoutBtn = document.getElementById("logout-btn");

const tableBody = document.getElementById("contacts-tbody");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");
const startDateInput = document.getElementById("start-date");
const endDateInput = document.getElementById("end-date");
const filterBtn = document.getElementById("filter-btn");
const resetBtn = document.getElementById("reset-btn");

const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");
const pageInfo = document.getElementById("page-info");

const loadingState = document.getElementById("loading-state");
const emptyState = document.getElementById("empty-state");

const messageModal = document.getElementById("message-modal");
const modalClose = document.getElementById("modal-close");
const modalBody = document.getElementById("modal-body");
const modalFooter = document.getElementById("modal-footer");

const replyModal = document.getElementById("reply-modal");
const replyInfo = document.getElementById("reply-info");
const replyMessage = document.getElementById("reply-message");
const sendReplyBtn = document.getElementById("send-reply-btn");

// Stats
const totalMessages = document.getElementById("total-messages");
const pendingMessages = document.getElementById("pending-messages");
const unreadCount = document.getElementById("unread-count");

// =========================================
// INITIALIZATION
// =========================================
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] API_BASE_URL:", API_BASE_URL);

  initCustomCursor();
  initParticles();
  initPasswordToggle();
  initEventListeners();

  // Check auth state
  if (token) {
    showDashboard();
  } else {
    showLogin();
  }
});

// =========================================
// CUSTOM CURSOR
// =========================================
function initCustomCursor() {
  const cursor = document.querySelector(".cursor");
  const follower = document.querySelector(".cursor-follower");

  if (!cursor || !follower) return;

  let mouseX = 0,
    mouseY = 0;
  let cursorX = 0,
    cursorY = 0;
  let followerX = 0,
    followerY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animate() {
    cursorX += (mouseX - cursorX) * 0.2;
    cursorY += (mouseY - cursorY) * 0.2;
    cursor.style.left = cursorX + "px";
    cursor.style.top = cursorY + "px";

    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    follower.style.left = followerX + "px";
    follower.style.top = followerY + "px";

    requestAnimationFrame(animate);
  }
  animate();

  // Hover effects
  const interactiveElements = document.querySelectorAll(
    "a, button, input, select, textarea, .nav-item, .feature-item, .btn-action"
  );
  interactiveElements.forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursor.classList.add("hover");
      follower.classList.add("hover");
    });
    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("hover");
      follower.classList.remove("hover");
    });
  });
}

// =========================================
// PARTICLES
// =========================================
function initParticles() {
  const container = document.getElementById("particles");
  if (!container) return;

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 15 + "s";
    particle.style.animationDuration = 15 + Math.random() * 10 + "s";
    container.appendChild(particle);
  }
}

// =========================================
// PASSWORD TOGGLE
// =========================================
function initPasswordToggle() {
  const toggleBtns = document.querySelectorAll(".toggle-password");

  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const input = document.getElementById(targetId);
      const eyeOpen = btn.querySelector(".eye-open");
      const eyeClosed = btn.querySelector(".eye-closed");

      if (input.type === "password") {
        input.type = "text";
        eyeOpen?.classList.add("hidden");
        eyeClosed?.classList.remove("hidden");
      } else {
        input.type = "password";
        eyeOpen?.classList.remove("hidden");
        eyeClosed?.classList.add("hidden");
      }
    });
  });
}

// =========================================
// EVENT LISTENERS
// =========================================
function initEventListeners() {
  // Login form
  loginForm?.addEventListener("submit", handleLogin);

  // Sidebar
  sidebarToggle?.addEventListener("click", () => {
    sidebar?.classList.toggle("collapsed");
  });

  mobileMenuBtn?.addEventListener("click", () => {
    sidebar?.classList.toggle("active");
  });

  // Close sidebar on outside click (mobile)
  document.addEventListener("click", (e) => {
    if (
      window.innerWidth <= 1024 &&
      sidebar?.classList.contains("active") &&
      !sidebar.contains(e.target) &&
      !mobileMenuBtn?.contains(e.target)
    ) {
      sidebar.classList.remove("active");
    }
  });

  document.querySelector(".back-link").addEventListener("click", (e) => {
    e.preventDefault();
    const link = e.currentTarget.href;

    document.body.style.opacity = "0";
    setTimeout(() => {
      window.location.href = link;
    }, 250);
  });

  // Logout
  logoutBtn?.addEventListener("click", handleLogout);

  // Filters
  filterBtn?.addEventListener("click", applyFilters);
  resetBtn?.addEventListener("click", resetFilters);

  // Search on Enter
  searchInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") applyFilters();
  });

  // Pagination
  prevPageBtn?.addEventListener("click", () => {
    if (currentPage > 1) fetchContacts(currentPage - 1);
  });

  nextPageBtn?.addEventListener("click", () => {
    fetchContacts(currentPage + 1);
  });

  // Modals
  modalClose?.addEventListener("click", closeMessageModal);
  messageModal
    ?.querySelector(".modal-backdrop")
    ?.addEventListener("click", closeMessageModal);

  document.querySelectorAll(".reply-modal-close").forEach((btn) => {
    btn.addEventListener("click", closeReplyModal);
  });
  replyModal
    ?.querySelector(".modal-backdrop")
    ?.addEventListener("click", closeReplyModal);

  sendReplyBtn?.addEventListener("click", handleSendReply);

  // Escape key to close modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMessageModal();
      closeReplyModal();
    }
  });
}

// =========================================
// NOTIFICATIONS
// =========================================
function showNotification(type, title, message) {
  const container = document.getElementById("notification-container");
  if (!container) return;

  const notification = document.createElement("div");
  notification.className = `notification ${type}`;

  const icons = {
    success: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
    error:
      '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>',
    warning: '<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
  };

  notification.innerHTML = `
    <svg class="notification-icon" viewBox="0 0 24 24" fill="currentColor">
      ${icons[type] || icons.success}
    </svg>
    <div class="notification-content">
      <div class="notification-title">${title}</div>
      <div class="notification-message">${message}</div>
    </div>
    <button class="notification-close">
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    </button>
  `;

  container.appendChild(notification);

  // Close button
  notification
    .querySelector(".notification-close")
    ?.addEventListener("click", () => {
      notification.classList.add("removing");
      setTimeout(() => notification.remove(), 300);
    });

  // Auto remove
  setTimeout(() => {
    if (notification.parentElement) {
      notification.classList.add("removing");
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// =========================================
// VIEW SWITCHING
// =========================================
function showLogin() {
  loginView?.classList.remove("hidden");
  dashboardView?.classList.add("hidden");
  adminKeyInput?.focus();
}

function showDashboard() {
  loginView?.classList.add("hidden");
  dashboardView?.classList.remove("hidden");
  fetchContacts();
  fetchStats();
}

// =========================================
// AUTHENTICATION
// =========================================
async function handleLogin(e) {
  e.preventDefault();

  const adminKey = adminKeyInput?.value.trim();

  if (!adminKey) {
    showError("Please enter your admin key");
    return;
  }

  const submitBtn = loginForm?.querySelector(".login-btn");
  const btnText = submitBtn?.querySelector(".btn-text");
  const btnLoader = submitBtn?.querySelector(".btn-loader");
  const btnIcon = submitBtn?.querySelector(".btn-icon");

  // Loading state
  if (submitBtn) submitBtn.disabled = true;
  btnText?.classList.add("hidden");
  btnIcon?.classList.add("hidden");
  btnLoader?.classList.remove("hidden");

  try {
    console.log("[v0] Attempting login to:", `${API_BASE_URL}/contact/auth`);

    const res = await fetch(`${API_BASE_URL}/contact/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ adminKey }),
    });

    console.log("[v0] Response status:", res.status);

    const data = await res.json();
    console.log("[v0] Response data:", data);

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Invalid admin key");
    }

    // Success
    token = data.token;
    localStorage.setItem("adminToken", token);
    hideError();
    showNotification("success", "Welcome!", "Successfully logged in");
    showDashboard();
  } catch (err) {
    console.error("[v0] Login error:", err);
    showError(err.message);
    showNotification("error", "Login Failed", err.message);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
    btnText?.classList.remove("hidden");
    btnIcon?.classList.remove("hidden");
    btnLoader?.classList.add("hidden");
  }
}

function handleLogout() {
  token = null;
  localStorage.removeItem("adminToken");
  showNotification("success", "Logged Out", "You have been logged out");
  showLogin();
}

function showError(message) {
  if (loginError) {
    loginError.textContent = message;
    loginError.classList.add("show");
    loginError.style.display = "block";
  }

  // Shake animation
  if (loginForm) {
    loginForm.style.animation = "none";
    setTimeout(() => {
      loginForm.style.animation = "shake 0.5s ease";
    }, 10);
  }
}

function hideError() {
  if (loginError) {
    loginError.classList.remove("show");
    loginError.style.display = "none";
  }
}

// =========================================
// FETCH CONTACTS
// =========================================
async function fetchContacts(page = 1) {
  currentPage = page;

  // Show loading
  loadingState?.classList.remove("hidden");
  emptyState?.classList.add("hidden");
  if (tableBody) tableBody.innerHTML = "";

  const params = new URLSearchParams({
    page,
    limit: 10,
  });

  if (currentFilters.status) params.set("status", currentFilters.status);
  if (currentFilters.search) params.set("search", currentFilters.search);
  if (currentFilters.startDate)
    params.set("startDate", currentFilters.startDate);
  if (currentFilters.endDate) params.set("endDate", currentFilters.endDate);

  try {
    console.log(
      "[v0] Fetching contacts from:",
      `${API_BASE_URL}/contact?${params.toString()}`
    );

    const res = await fetch(`${API_BASE_URL}/contact?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    console.log("[v0] Contacts response:", data);

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        handleLogout();
        throw new Error("Session expired. Please login again.");
      }
      throw new Error(data.message || "Failed to fetch messages");
    }

    loadingState?.classList.add("hidden");

    if (!data.data || data.data.length === 0) {
      emptyState?.classList.remove("hidden");
      renderPagination({ current: 1, pages: 1, total: 0 });
    } else {
      renderContacts(data.data);
      renderPagination(data.pagination);
    }
  } catch (err) {
    console.error("[v0] Fetch contacts error:", err);
    loadingState?.classList.add("hidden");
    showNotification("error", "Error", err.message);
  }
}

// =========================================
// FETCH STATS
// =========================================
async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE_URL}/contact/stats`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.success) {
      if (totalMessages) totalMessages.textContent = data.data.total || 0;
      if (pendingMessages) pendingMessages.textContent = data.data.pending || 0;
      if (unreadCount) unreadCount.textContent = data.data.pending || 0;
    }
  } catch (err) {
    console.error("[v0] Failed to fetch stats:", err);
  }
}

// =========================================
// RENDER CONTACTS
// =========================================
function renderContacts(contacts) {
  if (!tableBody) return;
  tableBody.innerHTML = "";

  contacts.forEach((contact, index) => {
    const tr = document.createElement("tr");
    tr.style.animationDelay = `${index * 0.05}s`;

    const date = new Date(contact.createdAt);
    const formattedDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    tr.innerHTML = `
      <td data-label="Name">${escapeHtml(contact.name)}</td>
      <td data-label="Email">${escapeHtml(contact.email)}</td>
      <td data-label="Message">
        <span class="message-preview">${escapeHtml(contact.message)}</span>
      </td>
      <td data-label="Status">
        <span class="status-badge ${contact.status}">${contact.status}</span>
      </td>
      <td data-label="Date">${formattedDate}</td>
      <td data-label="Actions">
        <div class="action-buttons">
          <button class="btn-action btn-view" data-id="${
            contact._id
          }" title="View Details">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
          </button>
          <button class="btn-action btn-reply" data-id="${
            contact._id
          }" data-email="${contact.email}" data-name="${
      contact.name
    }" title="Reply">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/>
            </svg>
          </button>
          <button class="btn-action btn-delete" data-id="${
            contact._id
          }" title="Delete">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        </div>
      </td>
    `;

    tableBody.appendChild(tr);
  });

  // Attach event handlers
  attachRowHandlers();

  // Reinitialize cursor for new elements
  initCustomCursor();
}

// =========================================
// RENDER PAGINATION
// =========================================
function renderPagination(pagination) {
  if (pageInfo)
    pageInfo.textContent = `Page ${pagination.current} of ${pagination.pages}`;
  if (prevPageBtn) prevPageBtn.disabled = pagination.current <= 1;
  if (nextPageBtn)
    nextPageBtn.disabled = pagination.current >= pagination.pages;
}

// =========================================
// FILTERS
// =========================================
function applyFilters() {
  currentFilters = {
    status: statusFilter?.value || "",
    search: searchInput?.value.trim() || "",
    startDate: startDateInput?.value || "",
    endDate: endDateInput?.value || "",
  };
  fetchContacts(1);
}

function resetFilters() {
  if (statusFilter) statusFilter.value = "";
  if (searchInput) searchInput.value = "";
  if (startDateInput) startDateInput.value = "";
  if (endDateInput) endDateInput.value = "";
  currentFilters = {};
  fetchContacts(1);
}

// =========================================
// ROW ACTION HANDLERS
// =========================================
function attachRowHandlers() {
  // View buttons
  document.querySelectorAll(".btn-view").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      viewMessage(id);
    });
  });

  // Reply buttons
  document.querySelectorAll(".btn-reply").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const email = btn.dataset.email;
      openReplyModal(id, name, email);
    });
  });

  // Delete buttons
  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      if (confirm("Are you sure you want to delete this message?")) {
        deleteMessage(id);
      }
    });
  });
}

// =========================================
// VIEW MESSAGE
// =========================================
async function viewMessage(id) {
  try {
    const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to fetch message");
    }

    const contact = data.data;
    currentMessageId = id;

    const date = new Date(contact.createdAt).toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    if (modalBody) {
      modalBody.innerHTML = `
        <div class="message-detail">
          <div class="detail-row">
            <span class="detail-label">From</span>
            <span class="detail-value">${escapeHtml(contact.name)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Email</span>
            <span class="detail-value">${escapeHtml(contact.email)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Status</span>
            <span class="status-badge ${contact.status}">${
        contact.status
      }</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Received</span>
            <span class="detail-value">${date}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Message</span>
            <div class="detail-message">${escapeHtml(contact.message)}</div>
          </div>
          ${
            contact.replyMessage
              ? `
          <div class="detail-row">
            <span class="detail-label">Your Reply</span>
            <div class="detail-message" style="background: rgba(0, 212, 255, 0.1); border-left: 3px solid #00d4ff;">${escapeHtml(
              contact.replyMessage
            )}</div>
          </div>
          `
              : ""
          }
        </div>
      `;
    }

    if (modalFooter) {
      modalFooter.innerHTML = `
        <button class="btn-cancel" onclick="closeMessageModal()">Close</button>
        ${
          contact.status === "pending"
            ? `
          <button class="btn-send" onclick="updateStatus('${id}', 'seen')">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
            Mark as Seen
          </button>
        `
            : ""
        }
      `;
    }

    messageModal?.classList.remove("hidden");

    // Mark as seen if pending
    if (contact.status === "pending") {
      updateStatus(id, "seen");
    }
  } catch (err) {
    showNotification("error", "Error", err.message);
  }
}

function closeMessageModal() {
  messageModal?.classList.add("hidden");
  currentMessageId = null;
}

// =========================================
// UPDATE STATUS
// =========================================
async function updateStatus(id, status) {
  try {
    const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to update status");
    }

    showNotification("success", "Updated", `Message marked as ${status}`);
    fetchContacts(currentPage);
    fetchStats();
  } catch (err) {
    showNotification("error", "Error", err.message);
  }
}

// =========================================
// DELETE MESSAGE
// =========================================
async function deleteMessage(id) {
  try {
    const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to delete message");
    }

    showNotification("success", "Deleted", "Message has been deleted");
    fetchContacts(currentPage);
    fetchStats();
  } catch (err) {
    showNotification("error", "Error", err.message);
  }
}

// =========================================
// REPLY MODAL
// =========================================
function openReplyModal(id, name, email) {
  currentMessageId = id;

  if (replyInfo) {
    replyInfo.innerHTML = `
      <p><strong>To:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    `;
  }

  if (replyMessage) replyMessage.value = "";
  replyModal?.classList.remove("hidden");
  replyMessage?.focus();
}

function closeReplyModal() {
  replyModal?.classList.add("hidden");
  currentMessageId = null;
}

async function handleSendReply() {
  const message = replyMessage?.value.trim();

  if (!message) {
    showNotification("warning", "Warning", "Please enter a reply message");
    return;
  }

  if (sendReplyBtn) {
    sendReplyBtn.disabled = true;
    sendReplyBtn.innerHTML = `
      <svg class="spinner" viewBox="0 0 24 24" style="width:20px;height:20px;animation:spin 1s linear infinite">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="31.4 31.4" stroke-linecap="round"/>
      </svg>
      Sending...
    `;
  }

  try {
    const res = await fetch(
      `${API_BASE_URL}/contact/${currentMessageId}/reply`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          replyMessage: message,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to send reply");
    }

    showNotification("success", "Sent!", "Reply has been sent successfully");
    closeReplyModal();
    fetchContacts(currentPage);
    fetchStats();
  } catch (err) {
    showNotification("error", "Error", err.message);
  } finally {
    if (sendReplyBtn) {
      sendReplyBtn.disabled = false;
      sendReplyBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
        </svg>
        Send Reply
      `;
    }
  }
}

// =========================================
// UTILITIES
// =========================================
function escapeHtml(text) {
  if (!text) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Make functions available globally for inline handlers
window.closeMessageModal = closeMessageModal;
window.updateStatus = updateStatus;
