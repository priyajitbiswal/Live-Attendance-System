# Live Attendance System

A backend system with **authentication**, **role-based access** (teacher/student), **class management**, and **WebSocket-based live attendance**.

## Tech Stack

- **Node.js** + **Express** - HTTP API
- **MongoDB** + **Mongoose** - Database
- **Zod** - Request validation
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **ws** - WebSocket

## Prerequisites

- Node.js (v18 or higher)
- MongoDB running locally (or use MongoDB Atlas)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start MongoDB** (if using local MongoDB)
   - Ensure MongoDB is running on `mongodb://127.0.0.1:27017`

3. **Optional: Create `.env` file**
   ```
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/attendance-system
   JWT_SECRET=your-secret-key
   ```

4. **Run the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## Project Structure (Beginner-Friendly)

```
src/
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   ├── User.js            # Teacher & Student accounts
│   ├── Class.js           # Classes with teacher + enrolled students
│   └── Attendance.js      # Persisted attendance records
├── middleware/
│   ├── auth.js            # JWT verification
│   ├── roleCheck.js       # Teacher/Student access control
│   └── validate.js        # Zod validation wrapper
├── schemas/
│   ├── authSchemas.js     # Signup, login validation
│   ├── classSchemas.js    # Class creation, add student
│   └── attendanceSchemas.js
├── state/
│   └── activeSession.js   # In-memory live attendance state
├── routes/
│   ├── authRoutes.js      # /auth/*
│   ├── classRoutes.js     # /class/*
│   ├── studentsRoutes.js # /students
│   └── attendanceRoutes.js # /attendance/*
├── websocket/
│   ├── wsServer.js        # WebSocket connection setup
│   └── wsHandler.js       # Event handlers (ATTENDANCE_MARKED, etc.)
├── utils/
│   └── response.js        # Standard API response helpers
├── app.js                 # Express app + routes
└── index.js               # Entry point (starts server + WebSocket)
```

## API Quick Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/signup | Register (teacher or student) |
| POST | /auth/login | Login, get JWT token |
| GET | /auth/me | Get current user (auth required) |

### Classes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /class | Create class (teacher) |
| POST | /class/:id/add-student | Add student to class (teacher) |
| GET | /class/:id | Get class details (teacher/student) |
| GET | /class/:id/my-attendance | Get my attendance (student) |

### Students & Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /students | List all students (teacher) |
| POST | /attendance/start | Start attendance session (teacher) |

### WebSocket
Connect: `ws://localhost:3000/ws?token=<JWT_TOKEN>`

**Events:**
- `ATTENDANCE_MARKED` - Teacher marks student (broadcast)
- `TODAY_SUMMARY` - Teacher gets summary (broadcast)
- `MY_ATTENDANCE` - Student checks own status (unicast)
- `DONE` - Teacher persists attendance (broadcast)

## Response Format

All HTTP responses follow:

**Success:** `{ "success": true, "data": { ... } }`  
**Error:** `{ "success": false, "error": "Error message" }`

## Testing

Use **API_EXAMPLES.md** for curl commands, or tools like **Postman** or **Thunder Client** to test the HTTP API. For WebSocket, use Postman's WebSocket feature or a tool like **wscat** (`npm i -g wscat`).
