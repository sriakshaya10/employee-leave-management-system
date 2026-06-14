const express = require('express');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  employeeValidation,
  employeeIdParamValidation
} = require('../controllers/employeeController');

const router = express.Router();

router.use(protect, authorizeRoles('Admin'));

router.route('/')
  .post(employeeValidation, validate, createEmployee)
  .get(getEmployees);

router.route('/:id')
  .get(employeeIdParamValidation, validate, getEmployeeById)
  .put(employeeIdParamValidation, employeeValidation, validate, updateEmployee)
  .delete(employeeIdParamValidation, validate, deleteEmployee);

module.exports = router;
