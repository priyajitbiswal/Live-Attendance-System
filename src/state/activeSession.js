/**
 * Active Session State (In-Memory)
 *
 * The server keeps ONE attendance session at a time in memory.
 * When a teacher starts attendance, we set this.
 * When they mark present/absent, we update it.
 * When they say DONE, we persist to MongoDB and clear it.
 *
 * Structure:
 * {
 *   classId: "mongoose_object_id_string",
 *   startedAt: "2025-03-11T10:00:00.000Z",
 *   attendance: { "studentId1": "present", "studentId2": "absent" }
 * }
 *
 * null = no active session
 */

let activeSession = null;

const getActiveSession = () => activeSession;

const setActiveSession = (session) => {
  activeSession = session;
};

const clearActiveSession = () => {
  activeSession = null;
};

const isSessionActive = () => activeSession !== null;

module.exports = {
  getActiveSession,
  setActiveSession,
  clearActiveSession,
  isSessionActive,
};
