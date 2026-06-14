# Employee Leave Management System

Production-ready Employee Leave Management System built with HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, and Chart.js.

This project uses MVC architecture with role-based access, employee leave workflows, approval history, search, pagination, dashboard statistics, and Chart.js reporting.

## Folder Structure

```text
employee-leave-management-system/
├─ app.js
├─ server.js
├─ package.json
├─ .env.example
├─ config/
│  └─ db.js
├─ controllers/
│  ├─ authController.js
│  ├─ dashboardController.js
│  ├─ employeeController.js
│  ├─ leaveController.js
│  └─ statisticsController.js
├─ middleware/
│  ├─ authMiddleware.js
│  ├─ errorMiddleware.js
│  └─ validateMiddleware.js
├─ models/
│  ├─ Employee.js
│  └─ Leave.js
├─ public/
│  ├─ css/styles.css
│  ├─ js/
│  │  ├─ admin-leaves.js
│  │  ├─ auth.js
│  │  ├─ config.js
│  │  ├─ dashboard.js
│  │  ├─ employees.js
│  │  ├─ leaves.js
│  │  └─ statistics.js
│  └─ pages/
│     ├─ admin-leaves.html
│     ├─ dashboard.html
│     ├─ employees.html
│     ├─ leaves.html
│     ├─ login.html
│     ├─ register.html
│     └─ statistics.html
├─ routes/
│  ├─ authRoutes.js
│  ├─ dashboardRoutes.js
│  ├─ employeeRoutes.js
│  ├─ leaveRoutes.js
│  └─ statisticsRoutes.js
├─ seed/
│  ├─ sample-data.json
│  └─ seed.js
└─ postman/
   └─ Employee Leave Management System.postman_collection.json
```

## File Guide

### Root
- `server.js`: Starts the server after connecting to MongoDB.
- `app.js`: Express app setup, middleware, static hosting, and route registration.
- `package.json`: Dependencies and scripts.
- `.env.example`: Environment variable template.

### Config
- `config/db.js`: MongoDB connection helper.

### Controllers
- `controllers/authController.js`: Register, login, logout, and current user endpoints.
- `controllers/employeeController.js`: Employee CRUD, search, and pagination.
- `controllers/leaveController.js`: Leave application and approval workflow.
- `controllers/dashboardController.js`: Role-aware summary metrics.
- `controllers/statisticsController.js`: Monthly, approval, and department-wise analytics.

### Middleware
- `middleware/authMiddleware.js`: JWT authentication and role-based authorization.
- `middleware/validateMiddleware.js`: Express-validator response handling.
- `middleware/errorMiddleware.js`: 404 and centralized error handler.

### Models
- `models/Employee.js`: Employee schema with bcrypt password hashing and Admin/Employee roles.
- `models/Leave.js`: Leave schema with Pending/Approved/Rejected status and `approvedBy` reference.

### Utils
- `utils/asyncHandler.js`: Async error wrapper.
- `utils/generateToken.js`: JWT generation helper.
- `utils/apiFeatures.js`: Search and pagination helper.

### Public Frontend
- `public/css/styles.css`: Responsive UI styling.
- `public/js/config.js`: Shared API wrapper, auth state, helpers, role-aware navigation.
- `public/js/auth.js`: Login/register page behavior and redirect.
- `public/js/dashboard.js`: Loads role-aware dashboard cards.
- `public/js/employees.js`: Admin employee CRUD, search, pagination.
- `public/js/leaves.js`: Employee leave apply and history flow.
- `public/js/admin-leaves.js`: Leave approval actions.
- `public/js/statistics.js`: Chart.js visualizations.
- `public/pages/*.html`: Page shells for each module.

### Data and API Testing
- `seed/sample-data.json`: Sample employees fixture.
- `seed/seed.js`: Inserts sample employees and leave requests.
- `postman/Employee Leave Management System.postman_collection.json`: Ready-to-import API collection.

## Setup Instructions

1. Install Node.js and MongoDB.
2. Create a new MongoDB database, for example `employee_leave_management`.
3. Copy `.env.example` to `.env` and update values.
4. Install dependencies:

```bash
npm install
```

5. Seed the database:

```bash
npm run seed
```

6. Start the server:

```bash
npm run dev
```

7. Open the app:
- `http://localhost:5000/login`
- `http://localhost:5000/register`
- `http://localhost:5000/dashboard`

## REST APIs

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Employees
- `GET /api/employees?page=1&search=...`
- `POST /api/employees`
- `GET /api/employees/:id`
- `PUT /api/employees/:id`
- `DELETE /api/employees/:id`

### Leaves
- `POST /api/leaves/apply`
- `GET /api/leaves/my-leaves`
- `PUT /api/leaves/:id`
- `GET /api/leaves/admin/all`
- `PATCH /api/leaves/:id/approve`
- `PATCH /api/leaves/:id/reject`
- `GET /api/leaves/:id`

### Dashboard
- `GET /api/dashboard/summary`

### Statistics
- `GET /api/statistics/monthly`
- `GET /api/statistics/approval`
- `GET /api/statistics/department`

## Deployment Instructions

### Local or VPS
1. Set production environment variables in `.env`.
2. Run `npm install --production`.
3. Use a process manager such as PM2:

```bash
pm install -g pm2
pm2 start server.js --name employee-leave-management
pm2 save
```

4. Put MongoDB Atlas or a managed MongoDB instance behind `MONGO_URI`.
5. Serve the app behind Nginx or another reverse proxy with HTTPS.

### Render / Railway / Azure
1. Add the repository to the platform.
2. Configure build command: `npm install`.
3. Configure start command: `npm start`.
4. Add environment variables from `.env.example`.
5. Point the MongoDB URI to Atlas or a managed instance.

## Default Seed Accounts
- Admin: `admin@company.com` / `Admin@123`
- Employee: `nirmal@gmail.com` / `Employee@123`
- Employee: `priya@company.com` / `Employee@123`
- Employee: `rahul@company.com` / `Employee@123`

## Notes
- JWT is stored in an HTTP-only cookie and returned in JSON for API clients like Postman.
- Employee list pagination defaults to 5 records per page.
- The frontend uses vanilla JavaScript and Chart.js from CDN.
