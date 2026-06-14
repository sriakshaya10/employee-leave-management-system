const { body, param } = require('express-validator');
const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const asyncHandler = require('../utils/asyncHandler');

const generateLeaveId = () => `LEV-${Date.now().toString().slice(-7)}`;

const applyLeave = asyncHandler(async (req, res) => {
  const { leaveType, fromDate, toDate, reason } = req.body;

  const leave = await Leave.create({
    leaveId: generateLeaveId(),
    employeeId: req.user._id,
    leaveType,
    fromDate,
    toDate,
    reason,
    status: 'Pending',
    remarks: '',
    approvedBy: null
  });

  res.status(201).json({ message: 'Leave applied successfully', leave });
});

const getMyLeaves = asyncHandler(async (req, res) => {
  const leaves = await Leave.find({ employeeId: req.user._id }).sort({ appliedAt: -1 });
  res.json(leaves);
});

const updateLeaveRequest = asyncHandler(async (req, res) => {
  const leave = await Leave.findOne({ _id: req.params.id, employeeId: req.user._id });
  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  if (leave.status !== 'Pending') {
    return res.status(400).json({ message: 'This leave request can no longer be edited' });
  }

  ['leaveType', 'fromDate', 'toDate', 'reason'].forEach((field) => {
    if (req.body[field] !== undefined) {
      leave[field] = req.body[field];
    }
  });

  await leave.save();
  res.json({ message: 'Leave updated', leave });
});

const cancelLeaveRequest = asyncHandler(async (req, res) => {
  return res.status(400).json({ message: 'Cancel action is not supported' });
});

const getAllLeaves = asyncHandler(async (req, res) => {
  const leaves = await Leave.find()
    .populate('employeeId', 'employeeId name department designation role')
    .populate('approvedBy', 'employeeId name department designation role')
    .sort({ appliedAt: -1 });
  res.json(leaves);
});

const approveLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  if (leave.status !== 'Pending') {
    return res.status(400).json({ message: 'Only pending leave requests can be processed' });
  }

  leave.status = 'Approved';
  leave.approvedBy = req.user._id;
  leave.remarks = req.body.remarks || 'Approved by admin';
  await leave.save();
  res.json({ message: 'Leave approved', leave });
});

const rejectLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  if (leave.status !== 'Pending') {
    return res.status(400).json({ message: 'Only pending leave requests can be processed' });
  }

  leave.status = 'Rejected';
  leave.approvedBy = req.user._id;
  leave.remarks = req.body.remarks || 'Rejected by admin';
  await leave.save();
  res.json({ message: 'Leave rejected', leave });
});

const getLeaveById = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id)
    .populate('employeeId', 'employeeId name department designation role')
    .populate('approvedBy', 'employeeId name department designation role');
  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  if (req.user.role !== 'Admin' && leave.employeeId._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json(leave);
});

const leaveValidation = [
  body('leaveType').notEmpty().withMessage('Leave type is required'),
  body('fromDate').isISO8601().withMessage('Valid fromDate is required'),
  body('toDate').isISO8601().withMessage('Valid toDate is required'),
  body('reason').notEmpty().withMessage('Reason is required')
];

const remarksValidation = [
  body('remarks').optional().trim().isLength({ min: 3 }).withMessage('Remarks must be at least 3 characters')
];

const leaveIdValidation = [
  param('id').isMongoId().withMessage('Invalid leave id')
];

module.exports = {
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
};
