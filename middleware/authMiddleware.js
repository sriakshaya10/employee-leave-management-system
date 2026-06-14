const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const Employee = require('../models/Employee');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const tokenFromHeader = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;
  const token = tokenFromHeader || req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await Employee.findById(decoded.id).select('-password');

  if (!user) {
    return res.status(401).json({ message: 'Not authorized, user not found' });
  }

  req.user = user;
  next();
});

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
};

module.exports = { protect, authorizeRoles };
