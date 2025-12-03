# Job Listing Portal

A comprehensive full-stack web application that connects job seekers with employers. Built with React for the frontend and Node.js/Express for the backend.

## Features

### User Authentication
- User registration and login for both job seekers and employers
- Secure password storage using bcrypt
- JWT-based authentication
- Protected routes based on user type

### Job Search
- Browse all available job listings
- Advanced search filters:
  - Keyword search (job title, description, company)
  - Location filter
  - Job type (Full-time, Part-time, Contract, Remote)
  - Salary range (min/max)

### Profile Management
- **Job Seekers:**
  - Personal information management
  - Resume upload (PDF, DOC, DOCX)
  - Contact details
- **Employers:**
  - Company information
  - Contact details

### Job Listings
- Employers can create, edit, and delete job listings
- Job listings include:
  - Job title and description
  - Qualifications
  - Responsibilities
  - Location
  - Job type
  - Salary range

### Job Applications
- Job seekers can apply for jobs with cover letters
- Resume upload/URL support
- Employers can:
  - View all applications for their jobs
  - Update application status (pending, reviewed, accepted, rejected)
  - View candidate information

### Dashboard
- **Job Seekers:**
  - Track all applied jobs
  - View application status
  - Quick access to job details
- **Employers:**
  - Manage all job listings
  - View and manage applications
  - Create new job postings

## Tech Stack

### Frontend
- React 18
- React Router DOM
- Axios for API calls
- CSS3 for styling

### Backend
- Node.js
- Express.js
- JWT for authentication
- bcryptjs for password hashing
- Multer for file uploads
- JSON file-based database (easily replaceable with MongoDB/PostgreSQL)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Steps

1. **Install backend dependencies**
   ```bash
   npm install
   ```

2. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Start the development servers**

   **Option 1: Run both servers concurrently (Recommended)**
   ```bash
   npm run dev
   ```

   **Option 2: Run servers separately**
   
   Terminal 1 (Backend):
   ```bash
   npm run server
   ```
   
   Terminal 2 (Frontend):
   ```bash
   npm run client
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
job-listing-portal/
├── server/
│   ├── data/
│   │   └── database.js          # JSON file-based database operations
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── jobs.js               # Job listing routes
│   │   ├── applications.js       # Application routes
│   │   └── profiles.js           # Profile management routes
│   └── index.js                  # Express server setup
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js    # Authentication context
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── JobListings.js
│   │   │   ├── JobDetails.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Profile.js
│   │   │   ├── CreateJob.js
│   │   │   └── EditJob.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - Get all jobs (with optional filters)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (employer only)
- `PUT /api/jobs/:id` - Update job (employer only, own jobs)
- `DELETE /api/jobs/:id` - Delete job (employer only, own jobs)
- `GET /api/jobs/employer/my-jobs` - Get employer's jobs

### Applications
- `POST /api/applications` - Apply for job (job seeker only)
- `GET /api/applications/my-applications` - Get job seeker's applications
- `GET /api/applications/job/:jobId` - Get applications for a job (employer only)
- `PUT /api/applications/:id/status` - Update application status (employer only)

### Profiles
- `GET /api/profiles` - Get current user profile
- `PUT /api/profiles` - Update profile
- `POST /api/profiles/resume` - Upload resume (job seeker only)

## Usage

### For Job Seekers
1. Register/Login as a job seeker
2. Complete your profile and upload your resume
3. Browse jobs using search and filters
4. Apply for jobs with a cover letter
5. Track your applications in the dashboard

### For Employers
1. Register/Login as an employer
2. Complete your company profile
3. Create job listings with detailed information
4. View and manage applications
5. Update application statuses (reviewed, accepted, rejected)

## License

This project is open source and available for educational purposes.

