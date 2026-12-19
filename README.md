# Frigga TaskFlow – MERN Task Management Application

A full-stack task management application built using the MERN stack. Frigga TaskFlow helps users organize tasks, manage deadlines, track progress and view task analytics through a responsive dashboard.

## Features

- **User Authentication:** User registration and login using JWT authentication.
- **Task Management:** Create, view, update and delete tasks.
- **Task Status:** Manage Pending, In Progress and Completed tasks.
- **Priority Management:** Organize tasks by Low, Medium and High priority.
- **Search and Filtering:** Find and filter tasks easily.
- **Task Reminders:** View upcoming and overdue tasks with browser notifications.
- **Dashboard and Analytics:** View task statistics and charts using Recharts.
- **Responsive Design:** Supports desktop, tablet and mobile screens.
- **User Data Protection:** Users can access and manage only their own tasks.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- React Router
- Recharts
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- express-rate-limit
- Helmet
- CORS

### Development Tools
- Visual Studio Code
- Postman
- MongoDB
- Git and GitHub
- Code0 VS Code Extension

## Project Architecture

```text
Frigga-TaskFlow/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   ├── pages/
│   │   └── App.jsx
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Visual Studio Code

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Frigga-TaskFlow
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual public GitHub repository URL.

### 2. Install backend dependencies

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
```

Use your own secure values. Never upload `.env` to GitHub.

### 3. Start the backend

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 4. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 5. Start the frontend

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Security Improvements

The following improvements were implemented and reviewed:

1. Authentication rate limiting using `express-rate-limit`.
2. Restricted CORS to the configured frontend origin.
3. Password length validation.
4. JWT user ID validation in authentication middleware.
5. Frontend handling of expired or invalid JWT sessions.
6. HTTP security headers using Helmet.
7. Task due-date validation to ignore invalid dates.
8. User-specific task access protection.

**Note:** JWT tokens are stored in browser localStorage in the current implementation. This has an XSS-related security risk and should be considered before production deployment.

## Testing and Verification

The following areas were tested:

- User registration and login.
- Task creation, updating and deletion.
- Task search and filtering.
- Task status and priority management.
- Dashboard charts and analytics.
- Multi-user task visibility and access protection.
- Desktop, tablet and mobile responsiveness.
- Frontend console and backend API checks.
- Authentication rate limiting.
- Security response headers.
- Expired JWT handling.
- Task reminder date validation.

Individual password-validation and invalid JWT user-ID edge cases should also be tested before marking every security check as fully verified.

## Screenshots

Add actual screenshots of your application below.

- Login and Registration
- Dashboard
- Task Management
- Kanban or List View
- Analytics
- Task Reminders
- Mobile Responsive View

## Demo Video

Add your project demonstration video link here:

`YOUR_DEMO_VIDEO_LINK`

## AI Development Experience – Code0

Code0 was used as a development assistant to understand the project architecture and review security and code quality.

### Activity 1 – Project Architecture Analysis

**Task:** Analyze the architecture of the Frigga TaskFlow MERN application.

**How Code0 helped:**

Used Code0 to inspect the existing project structure and explain the frontend, backend, database models, API endpoints, JWT authentication and task management functionality.

**Independent Verification:**

Verified the identified filenames and project structure in VS Code. Checked the authentication flow, API routes, Mongoose models and frontend components against the actual source code.

**Final Outcome:**

Obtained a clear understanding of the application's architecture and how the React frontend communicates with the Express backend and MongoDB database.

**File Changes:** None. This activity was performed for code understanding and analysis only.

### Activity 2 – Security and Code Quality Review

**Task:** Review the security, authentication, API handling and code quality of the application.

**How Code0 helped:**

Used Code0 to inspect authentication, password hashing, JWT handling, user-specific task access, API validation, CORS configuration and frontend error handling.

**Findings:**

Code0 identified eight potential improvements:

1. Add rate limiting to authentication routes.
2. Review JWT storage and XSS protection.
3. Restrict CORS to trusted frontend origins.
4. Add maximum password length validation.
5. Validate JWT user IDs.
6. Handle expired JWT tokens in the frontend.
7. Add HTTP security headers using Helmet.
8. Validate task due dates before processing reminders.

**Final Outcome:**

Identified security improvements and used the findings to guide subsequent implementation and testing.

**File Changes:** None during the initial review.

### Activity 3 – Authentication Rate Limiting

**Task:** Protect authentication endpoints against excessive repeated requests.

**How Code0 helped:**

Used Code0 to review authentication security and identify the need for rate limiting.

**Implementation:**

Integrated `express-rate-limit` into the Express application.

- Applied rate limiting to `/api/auth` routes.
- Configured a 15-minute time window.
- Allowed a maximum of 10 requests per IP within the configured window.

**Independent Verification:**

Tested the login endpoint using Postman. Verified successful login responses and confirmed that additional requests were blocked with HTTP 429 (Too Many Requests).

**Final Outcome:**

Authentication endpoints now have basic rate-limiting protection against excessive repeated requests.

### Activity 4 – CORS Configuration

Restricted cross-origin access to the configured frontend origin using Express CORS middleware.

### Activity 5 – Password Validation

Added password length validation with a minimum of 6 and maximum of 128 characters.

### Activity 6 – JWT User ID Validation

Added validation of the user ID decoded from the JWT before accepting the authenticated request.

### Activity 7 – Frontend JWT Expiration Handling

Added Axios response-interceptor handling for unauthorized API responses. Invalid or expired sessions are cleared and the user is redirected to the login page.

**Verification:** Tested the frontend session-expiration flow using an invalid token.

### Activity 8 – HTTP Security Headers

Integrated Helmet middleware into the Express application.

**Verification:** Checked security response headers using Postman.

### Activity 9 – Task Reminder Date Validation

Added validation to ignore missing or invalid task due dates before reminder calculations and notifications.

**Verification:** Tested reminder counts, upcoming tasks, overdue tasks and browser notifications.

## Future Enhancements

- Secure cookie-based authentication.
- Email and push notification integration.
- Task collaboration and sharing.
- Calendar integration.
- Production deployment and cloud hosting.
- Advanced reporting and analytics.

## Conclusion

Frigga TaskFlow is a full-stack MERN task management application developed to demonstrate frontend development, backend API development, database integration, authentication, security improvements and responsive UI design.

The project also provided practical experience with Code0-assisted code analysis, implementation and independent testing.

## Author

**Adesh Arjun Thorat**

MERN Stack Developer

**Project:** Frigga TaskFlow

**GitHub:** https://github.com/adesh8766/Frigga-TaskFlow.git
#   F r i g g a . T a s k F l o w  
 #   T a s k - f l o w  
 