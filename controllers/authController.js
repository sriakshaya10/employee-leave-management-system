const { body } = require('express-validator');
const Employee = require('../models/Employee');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

const buildCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production'
});

const registerEmployee = asyncHandler(async (req, res) => {
  const { name, email, password, department, designation } = req.body;
  const existingEmployee = await Employee.findOne({ email });

  if (existingEmployee) {
    return res.status(400).json({ message: 'Employee already exists' });
  }

  const employee = await Employee.create({
    employeeId: `EMP-${Date.now().toString().slice(-6)}`,
    name,
    email,
    password,
    department,
    designation,
    role: 'Employee'
  });

  const token = generateToken(employee._id, employee.role);
  res.cookie('token', token, buildCookieOptions());
  res.status(201).json({
    message: 'Employee registered successfully',
    token,
    employee: {
      id: employee._id,
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      role: employee.role
    }
  });
});

const loginEmployee = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const employee = await Employee.findOne({ email }).select('+password');

  if (!employee || !(await employee.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = generateToken(employee._id, employee.role);
  res.cookie('token', token, buildCookieOptions());
  res.json({
    message: 'Login successful',
    token,
    employee: {
      id: employee._id,
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      role: employee.role
    }
  });
});

const logoutEmployee = asyncHandler(async (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

const getCurrentEmployee = asyncHandler(async (req, res) => {
  res.json({ employee: req.user });
});

const registerValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('department').notEmpty().withMessage('Department is required'),
  body('designation').notEmpty().withMessage('Designation is required')
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

module.exports = {
  registerEmployee,
  loginEmployee,
  logoutEmployee,
  getCurrentEmployee,
  registerValidation,
  loginValidation
};
