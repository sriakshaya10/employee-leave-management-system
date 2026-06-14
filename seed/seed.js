const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');

const seedDatabase = async () => {
  try {
    await connectDB();

    await Leave.deleteMany();
    await Employee.deleteMany();

    const admin = await Employee.create({
      employeeId: 'ADM001',
      name: 'HR Admin',
      email: 'admin@company.com',
      password: 'Admin@123',
      department: 'HR',
      designation: 'HR Manager',
      role: 'Admin'
    });

    const employee1 = await Employee.create({
      employeeId: 'EMP001',
      name: 'Nirmal',
      email: 'nirmal@gmail.com',
      password: 'Employee@123',
      department: 'IT',
      designation: 'Software Engineer',
      role: 'Employee'
    });

    const employee2 = await Employee.create({
      employeeId: 'EMP002',
      name: 'Priya Verma',
      email: 'priya@company.com',
      password: 'Employee@123',
      department: 'Finance',
      designation: 'Accountant',
      role: 'Employee'
    });

    const employee3 = await Employee.create({
      employeeId: 'EMP003',
      name: 'Rahul Mehta',
      email: 'rahul@company.com',
      password: 'Employee@123',
      department: 'IT',
      designation: 'Software Engineer',
      role: 'Employee'
    });

    await Leave.insertMany([
      {
        leaveId: 'LEV-200001',
        employeeId: employee1._id,
        leaveType: 'Sick Leave',
        fromDate: new Date('2026-06-18'),
        toDate: new Date('2026-06-20'),
        reason: 'Fever',
        status: 'Pending',
        remarks: '',
        approvedBy: null
      },
      {
        leaveId: 'LEV-200002',
        employeeId: employee2._id,
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-06-10'),
        toDate: new Date('2026-06-12'),
        reason: 'Family function',
        status: 'Approved',
        remarks: 'Approved by HR',
        approvedBy: admin._id
      },
      {
        leaveId: 'LEV-200003',
        employeeId: employee3._id,
        leaveType: 'Earned Leave',
        fromDate: new Date('2026-05-02'),
        toDate: new Date('2026-05-05'),
        reason: 'Vacation',
        status: 'Rejected',
        remarks: 'Team coverage not available',
        approvedBy: admin._id
      }
    ]);

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
