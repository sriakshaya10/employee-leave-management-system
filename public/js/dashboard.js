const summaryContainer = document.querySelector('[data-summary]');
const userName = document.querySelector('[data-user-name]');
const dashboardTitle = document.querySelector('[data-dashboard-title]');
const dashboardCopy = document.querySelector('[data-dashboard-copy]');

requireRole(['Admin', 'Employee']);

if (userName) {
  const employee = getUser();
  userName.textContent = employee ? `${employee.name} (${employee.role})` : 'User';
}

const loadSummary = async () => {
  try {
    const data = await apiRequest('/dashboard/summary');
    if (dashboardTitle) {
      dashboardTitle.textContent = data.role === 'Admin' ? 'Admin Dashboard' : 'Employee Dashboard';
    }

    if (dashboardCopy) {
      dashboardCopy.textContent = data.role === 'Admin'
        ? 'Review employee activity, approve requests, and monitor company-wide leave statistics.'
        : 'Track your leave requests, review status updates, and jump directly to your leave history.';
    }

    summaryContainer.innerHTML = data.cards.map(({ label, value }) => `
      <div class="card">
        <p>${escapeHtml(label)}</p>
        <div class="value">${value}</div>
      </div>
    `).join('');
  } catch (error) {
    summaryContainer.innerHTML = `<div class="card">${escapeHtml(error.message)}</div>`;
  }
};

loadSummary();
