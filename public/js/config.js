const API_BASE = '/api';

const getToken = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('employee') || 'null');

const saveSession = ({ token, employee }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('employee', JSON.stringify(employee));
};

const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('employee');
};

const apiRequest = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers || {})
    },
    credentials: 'include',
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.errors = Array.isArray(data.errors) ? data.errors : [];
    throw error;
  }
  return data;
};

const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const formatDate = (value) => new Date(value).toLocaleDateString();

const statusBadge = (status) => `<span class="badge ${status}">${escapeHtml(status)}</span>`;

const showMessage = (element, message, type = 'success') => {
  element.className = `message ${type}`;
  element.textContent = message;
};

const getAllowedPaths = () => {
  const employee = getUser();
  if (!employee) {
    return new Set(['/login', '/register']);
  }

  if (employee.role === 'Admin') {
    return new Set(['/dashboard', '/employees', '/leaves', '/admin-leaves', '/statistics']);
  }

  return new Set(['/dashboard', '/leaves']);
};

const setupNavigation = () => {
  const allowedPaths = getAllowedPaths();
  document.querySelectorAll('.nav a').forEach((link) => {
    const path = new URL(link.getAttribute('href'), window.location.origin).pathname;
    if (!allowedPaths.has(path)) {
      link.style.display = 'none';
    }
  });

  document.querySelectorAll('.nav button[onclick="logout()"]')
    .forEach((button) => {
      if (!getUser()) {
        button.style.display = 'none';
      }
    });
};

const requireRole = (allowedRoles = []) => {
  const employee = getUser();
  if (!employee || (allowedRoles.length && !allowedRoles.includes(employee.role))) {
    window.location.href = '/login';
  }
};

const logout = async () => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch (error) {
    console.warn(error.message);
  }
  clearSession();
  window.location.href = '/login';
};

// Attach logout handler to all logout buttons
document.querySelectorAll('.nav button[data-logout]').forEach((button) => {
  button.addEventListener('click', logout);
});

setupNavigation();
