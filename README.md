# Student Grievance Portal

A full-stack solution for students to report issues and for administrators to manage and resolve them.

## Features

- **Students**: Register with profile photos, submit public/private grievances, track status, vote on issues, and provide feedback.
- **Administrators**: Manage all grievances, provide solutions, update statuses, and monitor reopened cases.
- **Security**: JWT-based authentication, password hashing, and role-based access control.

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, Lucide React, Framer Motion, Axios.
- **Backend**: Node.js, Express.js, JWT, Multer, Bcrypt.
- **Database**: MongoDB (Mongoose).

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB installed and running locally

### 1. Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (one is already provided) with:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/student-grievance
   JWT_SECRET=supersecretgrievancekey
   ```
4. **Seed the Admin User**:
   ```bash
   node seed.js
   ```
   *Credentials: admin@university.edu / admin123*
5. Start the server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Testing the Flow
1. **Register** as a student on the Register page (upload a photo).
2. **Login** and submit a **Public Grievance**.
3. **Login as Admin** (using seeded credentials) to view the grievance, provide a solution, and mark it as **Resolved**.
4. **Back as Student**, check the dashboard, view the solution, and mark it as **Satisfied** or **Not Satisfied**.
5. Test the **Public Feed** to see how students can vote on shared issues.
