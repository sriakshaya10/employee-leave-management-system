const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));
app.use(express.static('public'));

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/statistics', statisticsRoutes);

app.get('/', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/login.html'));
});
app.get('/login', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/login.html'));
});
app.get('/register', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/register.html'));
});
app.get('/dashboard', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/dashboard.html'));
});
app.get('/employees', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/employees.html'));
});
app.get('/leaves', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/leaves.html'));
});
app.get('/admin-leaves', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/admin-leaves.html'));
});
app.get('/statistics', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'public/pages/statistics.html'));
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
