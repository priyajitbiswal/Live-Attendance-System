# How This System Works (Beginner Guide)

## The Big Picture

1. **Teacher** creates a class and adds students (via HTTP API).
2. **Teacher** starts an attendance session (POST /attendance/start).
3. **Teacher** connects via WebSocket and marks students present/absent in real-time.
4. **Students** connect via WebSocket and can check their own status.
5. When done, **Teacher** sends `DONE` → we save to MongoDB and clear the session.

## Request Flow (HTTP)

```
Client sends request
    → Express receives it
    → Middleware runs (auth, validate, roleCheck)
    → Route handler runs
    → Response sent back
```

**Example: POST /auth/login**
1. Request hits `validate(loginSchema)` → checks email & password format
2. Route handler finds user, compares password with bcrypt
3. If match → generate JWT, return `{ success: true, data: { token } }`
4. If no match → return `{ success: false, error: "Invalid email or password" }`

## WebSocket Flow

```
Client connects: ws://localhost:3000/ws?token=JWT
    → Server verifies JWT
    → Attaches user info to connection (ws.user)
    → Client can send/receive JSON messages
```

**Message format:** `{ "event": "EVENT_NAME", "data": { ... } }`

**Example: Teacher marks student present**
1. Teacher sends: `{ "event": "ATTENDANCE_MARKED", "data": { "studentId": "s100", "status": "present" } }`
2. Server checks: Is user a teacher? Is there an active session?
3. Server updates in-memory: `activeSession.attendance["s100"] = "present"`
4. Server broadcasts same message to ALL connected clients

## In-Memory vs Database

| What                 | Where        | When                    |
|----------------------|-------------|-------------------------|
| Live attendance      | In-memory   | During active session   |
| User, Class, Attendance | MongoDB   | Permanent storage       |

When teacher sends `DONE`, we copy from memory → MongoDB, then clear memory.

## Key Files to Read First

1. **src/index.js** - Starts everything
2. **src/app.js** - Routes overview
3. **src/routes/authRoutes.js** - Simplest routes (signup, login)
4. **src/state/activeSession.js** - The "live" attendance state
