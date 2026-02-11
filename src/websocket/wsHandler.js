/**
 * WebSocket Handler
 *
 * Handles all WebSocket events:
 * - ATTENDANCE_MARKED (teacher) -> broadcast to all
 * - TODAY_SUMMARY (teacher) -> broadcast to all
 * - MY_ATTENDANCE (student) -> respond only to that student
 * - DONE (teacher) -> persist to DB, clear session, broadcast to all
 *
 * All connected clients share the same "room" - no room management.
 */

const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const {
  getActiveSession,
  setActiveSession,
  clearActiveSession,
} = require('../state/activeSession');

/**
 * Send error message to a WebSocket client
 */
const sendError = (ws, message) => {
  if (ws.readyState === ws.OPEN) {
    ws.send(
      JSON.stringify({
        event: 'ERROR',
        data: { message },
      })
    );
  }
};

/**
 * Broadcast message to all connected clients
 */
const broadcast = (clients, message) => {
  const payload = JSON.stringify(message);
  clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.send(payload);
    }
  });
};

/**
 * Handle incoming WebSocket message
 */
const handleMessage = async (ws, messageStr, clients) => {
  let msg;
  try {
    msg = JSON.parse(messageStr);
  } catch {
    sendError(ws, 'Invalid message format');
    return;
  }

  const { event, data } = msg;

  switch (event) {
    case 'ATTENDANCE_MARKED':
      await handleAttendanceMarked(ws, data, clients);
      break;
    case 'TODAY_SUMMARY':
      await handleTodaySummary(ws, clients);
      break;
    case 'MY_ATTENDANCE':
      handleMyAttendance(ws, clients);
      break;
    case 'DONE':
      await handleDone(ws, clients);
      break;
    default:
      sendError(ws, `Unknown event: ${event}`);
  }
};

/**
 * Teacher marks a student as present/absent
 */
async function handleAttendanceMarked(ws, data, clients) {
  if (ws.user.role !== 'teacher') {
    sendError(ws, 'Forbidden, teacher event only');
    return;
  }

  const session = getActiveSession();
  if (!session) {
    sendError(ws, 'No active attendance session');
    return;
  }

  const { studentId, status } = data || {};
  if (!studentId || !status || !['present', 'absent'].includes(status)) {
    sendError(ws, 'Invalid data: studentId and status (present/absent) required');
    return;
  }

  session.attendance[studentId] = status;
  setActiveSession(session);

  broadcast(clients, {
    event: 'ATTENDANCE_MARKED',
    data: { studentId, status },
  });
}

/**
 * Teacher requests today's summary
 */
async function handleTodaySummary(ws, clients) {
  if (ws.user.role !== 'teacher') {
    sendError(ws, 'Forbidden, teacher event only');
    return;
  }

  const session = getActiveSession();
  if (!session) {
    sendError(ws, 'No active attendance session');
    return;
  }

  const entries = Object.entries(session.attendance);
  const present = entries.filter(([, s]) => s === 'present').length;
  const absent = entries.filter(([, s]) => s === 'absent').length;
  const total = present + absent;

  broadcast(clients, {
    event: 'TODAY_SUMMARY',
    data: { present, absent, total },
  });
}

/**
 * Student asks for their own attendance status
 */
function handleMyAttendance(ws, clients) {
  if (ws.user.role !== 'student') {
    sendError(ws, 'Forbidden, student event only');
    return;
  }

  const session = getActiveSession();
  let status = 'not yet updated';

  if (session && session.attendance[ws.user.userId]) {
    status = session.attendance[ws.user.userId];
  }

  if (ws.readyState === ws.OPEN) {
    ws.send(
      JSON.stringify({
        event: 'MY_ATTENDANCE',
        data: { status },
      })
    );
  }
}

/**
 * Teacher says DONE - persist to DB, clear session, broadcast summary
 */
async function handleDone(ws, clients) {
  if (ws.user.role !== 'teacher') {
    sendError(ws, 'Forbidden, teacher event only');
    return;
  }

  const session = getActiveSession();
  if (!session) {
    sendError(ws, 'No active attendance session');
    return;
  }

  const classDoc = await Class.findById(session.classId).populate('studentIds');
  if (!classDoc) {
    sendError(ws, 'Class not found');
    return;
  }

  const studentIds = classDoc.studentIds.map((s) =>
    typeof s === 'object' ? s._id.toString() : s.toString()
  );

  // Mark students not in attendance as absent
  studentIds.forEach((sid) => {
    if (!session.attendance[sid]) {
      session.attendance[sid] = 'absent';
    }
  });

  // Persist to MongoDB
  const records = Object.entries(session.attendance).map(([studentId, status]) => ({
    classId: session.classId,
    studentId,
    status,
  }));

  await Attendance.insertMany(records);

  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const total = records.length;

  clearActiveSession();

  broadcast(clients, {
    event: 'DONE',
    data: {
      message: 'Attendance persisted',
      present,
      absent,
      total,
    },
  });
}

module.exports = {
  handleMessage,
  sendError,
  broadcast,
};
