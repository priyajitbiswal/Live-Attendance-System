/**
 * Attendance System - Main Entry Point
 *
 * This file:
 * 1. Connects to MongoDB
 * 2. Starts the HTTP server (Express)
 * 3. Attaches the WebSocket server
 *
 * Run: npm start (or npm run dev for auto-reload)
 */

const http = require('http');
const { connectDB } = require('./config/db');
const app = require('./app');
const { setupWebSocket } = require('./websocket/wsServer');

const PORT = process.env.PORT || 3000;

async function start() {
  // Connect to MongoDB first
  await connectDB();

  // Create HTTP server (Express works with it)
  const server = http.createServer(app);

  // Attach WebSocket to the same server
  // So both HTTP and WS run on the same port (3000)
  setupWebSocket(server);

  server.listen(PORT, () => {
    console.log(`\n✓ Server running at http://localhost:${PORT}`);
    console.log(`  WebSocket: ws://localhost:${PORT}/ws?token=<JWT>\n`);
  });
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
