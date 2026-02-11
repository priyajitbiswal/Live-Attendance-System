# API Examples (Testing with curl)

Replace `TOKEN` with your JWT after login. Replace IDs with actual IDs from your database.

## 1. Signup (Teacher)
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Dr. Smith","email":"teacher@test.com","password":"123456","role":"teacher"}'
```

## 2. Signup (Student)
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Rahul","email":"rahul@test.com","password":"123456","role":"student"}'
```

## 3. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teacher@test.com","password":"123456"}'
```
Copy the `token` from the response.

## 4. Get Me (with token)
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: YOUR_TOKEN_HERE"
```

## 5. Create Class (teacher)
```bash
curl -X POST http://localhost:3000/class \
  -H "Content-Type: application/json" \
  -H "Authorization: YOUR_TOKEN_HERE" \
  -d '{"className":"Maths 101"}'
```

## 6. Add Student to Class (teacher)
```bash
curl -X POST http://localhost:3000/class/CLASS_ID/add-student \
  -H "Content-Type: application/json" \
  -H "Authorization: YOUR_TOKEN_HERE" \
  -d '{"studentId":"STUDENT_ID"}'
```

## 7. Start Attendance (teacher)
```bash
curl -X POST http://localhost:3000/attendance/start \
  -H "Content-Type: application/json" \
  -H "Authorization: YOUR_TOKEN_HERE" \
  -d '{"classId":"CLASS_ID"}'
```

## WebSocket (use a tool like Postman or wscat)

**Connect:** `ws://localhost:3000/ws?token=YOUR_TOKEN_HERE`

**Send (Teacher - mark present):**
```json
{"event":"ATTENDANCE_MARKED","data":{"studentId":"STUDENT_ID","status":"present"}}
```

**Send (Teacher - get summary):**
```json
{"event":"TODAY_SUMMARY"}
```

**Send (Student - check my status):**
```json
{"event":"MY_ATTENDANCE"}
```

**Send (Teacher - persist and finish):**
```json
{"event":"DONE"}
```
