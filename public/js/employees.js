requireRole(['Admin']);

const employeeForm = document.querySelector('[data-employee-form]');
const employeeMessage = document.querySelector('[data-employee-message]');
const employeeTable = document.querySelector('[data-employee-table]');
const pagination = document.querySelector('[data-pagination]');
const searchInput = document.querySelector('[data-search]');
const formTitle = document.querySelector('[data-form-title]');
const submitButton = document.querySelector('[data-submit-button]');
const resetButton = document.querySelector('[data-reset-button]');

let currentPage = 1;
let currentSearch = '';
let editingId = null;

const getEmployeeFormData = () => Object.fromEntries(new FormData(employeeForm).entries());

const resetForm = () => {
  editingId = null;
  employeeForm.reset();
  formTitle.textContent = 'Add Employee';
  submitButton.textContent = 'Save Employee';
};

const renderEmployees = (response) => {
  const { data, page, totalPages } = response;
  employeeTable.innerHTML = data.map((employee) => `
    <tr>
      <td>${escapeHtml(employee.employeeId)}</td>
      <td>${escapeHtml(employee.name)}</td>
      <td>${escapeHtml(employee.email)}</td>
      <td>${escapeHtml(employee.department)}</td>
      <td>${escapeHtml(employee.designation)}</td>
      <td>${escapeHtml(employee.role)}</td>
      <td>${formatDate(employee.createdAt)}</td>
      <td>
        <div class="actions">
          <button class="btn" data-edit="${employee._id}">Edit</button>
          <button class="btn btn-danger" data-delete="${employee._id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');

  pagination.innerHTML = `
    <button class="btn" ${page <= 1 ? 'disabled' : ''} data-prev>Previous</button>
    <span class="helper">Page ${page} of ${totalPages || 1}</span>
    <button class="btn" ${(page >= totalPages) ? 'disabled' : ''} data-next>Next</button>
  `;
};

const loadEmployees = async () => {
  const response = await apiRequest(`/employees?search=${encodeURIComponent(currentSearch)}&page=${currentPage}`);
  renderEmployees(response);
};

employeeForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = getEmployeeFormData();

  try {
    if (editingId) {
      await apiRequest(`/employees/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      showMessage(employeeMessage, 'Employee updated successfully');
    } else {
      await apiRequest('/employees', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      showMessage(employeeMessage, 'Employee created successfully');
    }
    resetForm();
    loadEmployees();
  } catch (error) {
    showMessage(employeeMessage, error.message, 'error');
  }
});

resetButton?.addEventListener('click', resetForm);
searchInput?.addEventListener('input', (event) => {
  currentSearch = event.target.value;
  currentPage = 1;
  loadEmployees();
});

employeeTable?.addEventListener('click', async (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;

  if (editId) {
    const employee = (await apiRequest(`/employees/${editId}`));
    editingId = editId;
    formTitle.textContent = 'Update Employee';
    submitButton.textContent = 'Update Employee';
    employeeForm.employeeId.value = employee.employeeId;
    employeeForm.name.value = employee.name;
    employeeForm.email.value = employee.email;
    employeeForm.department.value = employee.department;
    employeeForm.designation.value = employee.designation;
    employeeForm.role.value = employee.role;
    employeeForm.password.value = '';
  }

  if (deleteId) {
    if (confirm('Delete this employee?')) {
      await apiRequest(`/employees/${deleteId}`, { method: 'DELETE' });
      loadEmployees();
    }
  }
});

pagination?.addEventListener('click', (event) => {
  if (event.target.matches('[data-prev]') && currentPage > 1) {
    currentPage -= 1;
    loadEmployees();
  }
  if (event.target.matches('[data-next]')) {
    currentPage += 1;
    loadEmployees();
  }
});

loadEmployees();
