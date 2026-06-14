const asyncHandler = require('../utils/asyncHandler');
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');

const getDashboardSummary = asyncHandler(async (req, res) => {
  if (req.user.role === 'Admin') {
    const [totalEmployees, totalLeaves, approvedLeaves, rejectedLeaves, pendingLeaves] = await Promise.all([
      Employee.countDocuments(),
      Leave.countDocuments(),
      Leave.countDocuments({ status: 'Approved' }),
      Leave.countDocuments({ status: 'Rejected' }),
      Leave.countDocuments({ status: 'Pending' })
    ]);

    return res.json({
      role: 'Admin',
      cards: [
        { label: 'Total Employees', value: totalEmployees },
        { label: 'Total Leave Requests', value: totalLeaves },
        { label: 'Approved Leaves', value: approvedLeaves },
        { label: 'Rejected Leaves', value: rejectedLeaves },
        { label: 'Pending Leaves', value: pendingLeaves }
      ]
    });
  }

  const [totalLeaves, approvedLeaves, rejectedLeaves, pendingLeaves] = await Promise.all([
    Leave.countDocuments({ employeeId: req.user._id }),
    Leave.countDocuments({ employeeId: req.user._id, status: 'Approved' }),
    Leave.countDocuments({ employeeId: req.user._id, status: 'Rejected' }),
    Leave.countDocuments({ employeeId: req.user._id, status: 'Pending' })
  ]);

  res.json({
    role: 'Employee',
    cards: [
      { label: 'My Leave Requests', value: totalLeaves },
      { label: 'Approved Leaves', value: approvedLeaves },
      { label: 'Rejected Leaves', value: rejectedLeaves },
      { label: 'Pending Leaves', value: pendingLeaves }
    ]
  });
});

module.exports = { getDashboardSummary };
