const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  registerEmployee,
  loginEmployee,
  logoutEmployee,
  getCurrentEmployee,
  registerValidation,
  loginValidation
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerValidation, validate, registerEmployee);
router.post('/login', loginValidation, validate, loginEmployee);
router.post('/logout', logoutEmployee);
router.get('/me', protect, getCurrentEmployee);

module.exports = router;
