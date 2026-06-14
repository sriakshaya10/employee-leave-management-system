requireRole(['Admin']);

const monthlyCanvas = document.querySelector('#monthlyChart');
const approvalCanvas = document.querySelector('#approvalChart');
const departmentCanvas = document.querySelector('#departmentChart');

const STATUS_ORDER = ['Approved', 'Rejected', 'Pending'];
const STATUS_COLORS = {
  Approved: '#22c55e',
  Rejected: '#ef4444',
  Pending: '#f59e0b'
};

const labelsFromMonthly = (data) => data.map((item) => {
  const month = new Date(item._id.year, item._id.month - 1).toLocaleString('default', { month: 'short' });
  return `${month} ${item._id.year}`;
});

const normalizeStatus = (status) => {
  const value = String(status || '').toLowerCase();
  if (value === 'approved') return 'Approved';
  if (value === 'rejected') return 'Rejected';
  return 'Pending';
};

const loadCharts = async () => {
  if (!monthlyCanvas || !approvalCanvas || !departmentCanvas) {
    return;
  }

  const [monthly, approval, department] = await Promise.all([
    apiRequest('/statistics/monthly'),
    apiRequest('/statistics/approval'),
    apiRequest('/statistics/department')
  ]);

  new Chart(monthlyCanvas, {
    type: 'line',
    data: {
      labels: labelsFromMonthly(monthly),
      datasets: [
        { label: 'Approved', data: monthly.map((item) => item.approved), borderColor: STATUS_COLORS.Approved, pointRadius: 3, tension: 0.25 },
        { label: 'Rejected', data: monthly.map((item) => item.rejected), borderColor: STATUS_COLORS.Rejected, pointRadius: 3, tension: 0.25 },
        { label: 'Pending', data: monthly.map((item) => item.pending), borderColor: STATUS_COLORS.Pending, pointRadius: 3, tension: 0.25 }
      ]
    },
    options: { responsive: true, plugins: { legend: { labels: { color: '#e5eefb' } } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
  });

  const approvalCounts = {
    Approved: 0,
    Rejected: 0,
    Pending: 0
  };

  approval.forEach((item) => {
    const key = normalizeStatus(item._id);
    approvalCounts[key] += item.count || 0;
  });

  new Chart(approvalCanvas, {
    type: 'doughnut',
    data: {
      labels: STATUS_ORDER,
      datasets: [{
        data: STATUS_ORDER.map((status) => approvalCounts[status]),
        backgroundColor: STATUS_ORDER.map((status) => STATUS_COLORS[status])
      }]
    },
    options: { responsive: true, plugins: { legend: { labels: { color: '#e5eefb' } } } }
  });

  new Chart(departmentCanvas, {
    type: 'bar',
    data: {
      labels: department.map((item) => item._id),
      datasets: [
        { label: 'Total', data: department.map((item) => item.total), backgroundColor: '#38bdf8' },
        { label: 'Approved', data: department.map((item) => item.approved), backgroundColor: STATUS_COLORS.Approved },
        { label: 'Rejected', data: department.map((item) => item.rejected), backgroundColor: STATUS_COLORS.Rejected },
        { label: 'Pending', data: department.map((item) => item.pending), backgroundColor: STATUS_COLORS.Pending }
      ]
    },
    options: { responsive: true, plugins: { legend: { labels: { color: '#e5eefb' } } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
  });
};

loadCharts();
