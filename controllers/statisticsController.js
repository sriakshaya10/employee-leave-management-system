const asyncHandler = require('../utils/asyncHandler');
const Leave = require('../models/Leave');

const getMonthlyLeaveStatistics = asyncHandler(async (req, res) => {
  const data = await Leave.aggregate([
    {
      $group: {
        _id: { year: { $year: '$appliedAt' }, month: { $month: '$appliedAt' } },
        total: { $sum: 1 },
        approved: {
          $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] }
        },
        rejected: {
          $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] }
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] }
        }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  res.json(data);
});

const getApprovalChartData = asyncHandler(async (req, res) => {
  const data = await Leave.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  res.json(data);
});

const getDepartmentWiseStatistics = asyncHandler(async (req, res) => {
  const data = await Leave.aggregate([
    {
      $lookup: {
        from: 'employees',
        localField: 'employeeId',
        foreignField: '_id',
        as: 'employee'
      }
    },
    { $unwind: '$employee' },
    {
      $group: {
        _id: '$employee.department',
        total: { $sum: 1 },
        approved: {
          $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] }
        },
        rejected: {
          $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] }
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] }
        }
      }
    },
    { $sort: { total: -1 } }
  ]);

  res.json(data);
});

module.exports = {
  getMonthlyLeaveStatistics,
  getApprovalChartData,
  getDepartmentWiseStatistics
};
