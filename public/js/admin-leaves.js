requireRole(['Admin']);

const adminLeaveTable = document.querySelector('[data-admin-leave-table]');
const adminLeaveMessage = document.querySelector('[data-admin-leave-message]');

const loadAdminLeaves = async () => {
  const leaves = await apiRequest('/leaves/admin/all');
  adminLeaveTable.innerHTML = leaves.map((leave) => `
    <tr>
      <td>${escapeHtml(leave.leaveId)}</td>
      <td>${escapeHtml(leave.employeeId?.name || '')}</td>
      <td>${escapeHtml(leave.employeeId?.department || '')}</td>
      <td>${escapeHtml(leave.leaveType)}</td>
      <td>${formatDate(leave.fromDate)} - ${formatDate(leave.toDate)}</td>
      <td>${statusBadge(leave.status)}</td>
      <td>${escapeHtml(leave.approvedBy?.name || '-')}</td>
      <td>${escapeHtml(leave.remarks || '-')}</td>
      <td>
        <div class="actions">
          <button class="btn btn-success" data-approve="${leave._id}" ${leave.status !== 'Pending' ? 'disabled' : ''}>Approve</button>
          <button class="btn btn-danger" data-reject="${leave._id}" ${leave.status !== 'Pending' ? 'disabled' : ''}>Reject</button>
        </div>
      </td>
    </tr>
  `).join('');
};

adminLeaveTable?.addEventListener('click', async (event) => {
  const approveId = event.target.dataset.approve;
  const rejectId = event.target.dataset.reject;

  if (approveId) {
    const remarks = prompt('Enter approval remarks', 'Approved by HR');
    await apiRequest(`/leaves/${approveId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ remarks })
    });
    showMessage(adminLeaveMessage, 'Leave approved');
    loadAdminLeaves();
  }

  if (rejectId) {
    const remarks = prompt('Enter rejection remarks', 'Rejected by HR');
    await apiRequest(`/leaves/${rejectId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ remarks })
    });
    showMessage(adminLeaveMessage, 'Leave rejected');
    loadAdminLeaves();
  }
});

loadAdminLeaves();
