const { body, param } = require('express-validator');
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');
const asyncHandler = require('../utils/asyncHandler');
const APIFeatures = require('../utils/apiFeatures');

const normalizeRole = (role) => {
  const value = String(role || 'Employee').trim().toLowerCase();
  return value === 'admin' ? 'Admin' : 'Employee';
};

const buildEmployeePayload = (bodyData) => ({
  name: bodyData.name,
  email: bodyData.email,
  department: bodyData.department,
  designation: bodyData.designation,
  role: normalizeRole(bodyData.role)
});

const createEmployee = asyncHandler(async (req, res) => {
  const exists = await Employee.findOne({ email: req.body.email });
  if (exists) {
    return res.status(400).json({ message: 'Employee already exists' });
  }

  const employee = await Employee.create({
    employeeId: `EMP-${Date.now().toString().slice(-6)}`,
    password: req.body.password,
    ...buildEmployeePayload(req.body)
  });

  res.status(201).json({ message: 'Employee created', employee });
});

const getEmployees = asyncHandler(async (req, res) => {
  const features = new APIFeatures(Employee.find().select('-password'), req.query)
    .search(['name', 'employeeId', 'department'])
    .paginate(5);

  const employees = await features.query.sort({ createdAt: -1 });
  const total = await Employee.countDocuments();

  res.json({
    data: employees,
    page: features.pagination.page,
    limit: features.pagination.limit,
    total,
    totalPages: Math.ceil(total / features.pagination.limit)
  });
});

const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id).select('-password');
  if (!employee) {
    return res.status(404).json({ message: 'Employee not found' });
  }
  res.json(employee);
});

const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id).select('+password');
  if (!employee) {
    return res.status(404).json({ message: 'Employee not found' });
  }

  Object.assign(employee, buildEmployeePayload(req.body));
  if (req.body.password) {
    employee.password = req.body.password;
  }

  await employee.save();
  res.json({ message: 'Employee updated', employee: { ...employee.toObject(), password: undefined } });
});

const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    return res.status(404).json({ message: 'Employee not found' });
  }

  await Leave.deleteMany({ employeeId: employee._id });
  await employee.deleteOne();
  res.json({ message: 'Employee deleted' });
});

const employeeValidation = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('department').optional().notEmpty().withMessage('Department cannot be empty'),
  body('designation').optional().notEmpty().withMessage('Designation cannot be empty')
];

const employeeIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid employee id')
];

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  employeeValidation,
  employeeIdParamValidation
};
