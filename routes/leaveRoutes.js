const express = require('express');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  applyLeave,
  getMyLeaves,
  updateLeaveRequest,
  cancelLeaveRequest,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  getLeaveById,
  leaveValidation,
  remarksValidation,
  leaveIdValidation
} = require('../controllers/leaveController');

const router = express.Router();

router.use(protect);

router.post('/apply', leaveValidation, validate, applyLeave);
router.get('/my-leaves', getMyLeaves);
router.put('/:id', leaveIdValidation, leaveValidation, validate, updateLeaveRequest);
router.patch('/:id/cancel', leaveIdValidation, validate, cancelLeaveRequest);
router.get('/:id', leaveIdValidation, validate, getLeaveById);

router.get('/admin/all', authorizeRoles('Admin'), getAllLeaves);
router.patch('/:id/approve', authorizeRoles('Admin'), leaveIdValidation, remarksValidation, validate, approveLeave);
router.patch('/:id/reject', authorizeRoles('Admin'), leaveIdValidation, remarksValidation, validate, rejectLeave);

module.exports = router;
