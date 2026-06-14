requireRole(['Admin', 'Employee']);

const leaveForm = document.querySelector('[data-leave-form]');
const leaveMessage = document.querySelector('[data-leave-message]');
const leaveTable = document.querySelector('[data-leave-table]');
const leaveFormTitle = document.querySelector('[data-leave-form-title]');
const leaveSubmitButton = document.querySelector('[data-leave-submit-button]');
const leaveResetButton = document.querySelector('[data-leave-reset-button]');

let currentLeaveId = null;

const resetLeaveForm = () => {
  currentLeaveId = null;
  leaveForm.reset();
  leaveFormTitle.textContent = 'Apply Leave';
  leaveSubmitButton.textContent = 'Apply';
};

const loadLeaves = async () => {
  const leaves = await apiRequest('/leaves/my-leaves');
  leaveTable.innerHTML = leaves.map((leave) => `
    <tr>
      <td>${escapeHtml(leave.leaveId)}</td>
      <td>${escapeHtml(leave.leaveType)}</td>
      <td>${formatDate(leave.fromDate)}</td>
      <td>${formatDate(leave.toDate)}</td>
      <td>${escapeHtml(leave.reason)}</td>
      <td>${statusBadge(leave.status)}</td>
      <td>${escapeHtml(leave.approvedBy?.name || '-')}</td>
      <td>${escapeHtml(leave.remarks || '-')}</td>
      <td>
        <div class="actions">
          <button class="btn" data-edit="${leave._id}" ${leave.status !== 'Pending' ? 'disabled' : ''}>Edit</button>
        </div>
      </td>
    </tr>
  `).join('');
};

leaveForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(leaveForm).entries());

  try {
    if (currentLeaveId) {
      await apiRequest(`/leaves/${currentLeaveId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      showMessage(leaveMessage, 'Leave updated successfully');
    } else {
      await apiRequest('/leaves/apply', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      showMessage(leaveMessage, 'Leave applied successfully');
    }
    resetLeaveForm();
    loadLeaves();
  } catch (error) {
    showMessage(leaveMessage, error.message, 'error');
  }
});

leaveResetButton?.addEventListener('click', resetLeaveForm);

leaveTable?.addEventListener('click', async (event) => {
  const editId = event.target.dataset.edit;
  if (editId) {
    const leave = await apiRequest(`/leaves/${editId}`);
    currentLeaveId = editId;
    leaveFormTitle.textContent = 'Edit Leave Request';
    leaveSubmitButton.textContent = 'Update Leave';
    leaveForm.leaveType.value = leave.leaveType;
    leaveForm.fromDate.value = leave.fromDate.slice(0, 10);
    leaveForm.toDate.value = leave.toDate.slice(0, 10);
    leaveForm.reason.value = leave.reason;
  }
});

loadLeaves();
