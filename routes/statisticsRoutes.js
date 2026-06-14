const express = require('express');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const {
  getMonthlyLeaveStatistics,
  getApprovalChartData,
  getDepartmentWiseStatistics
} = require('../controllers/statisticsController');

const router = express.Router();

router.get('/monthly', protect, authorizeRoles('Admin'), getMonthlyLeaveStatistics);
router.get('/approval', protect, authorizeRoles('Admin'), getApprovalChartData);
router.get('/department', protect, authorizeRoles('Admin'), getDepartmentWiseStatistics);

module.exports = router;
