/**
 * WebSocket Server
 *
 * - Listens for connections at ws://localhost:3000/ws?token=<JWT>
 * - Verifies JWT on connect
 * - Attaches user info to each connection
 * - Passes messages to the handler
 */

const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const { handleMessage, sendError } = require('./wsHandler');

// Store all connected clients for broadcasting
const clients = new Set();

/**
 * Setup WebSocket server and attach to HTTP server
 */
function setupWebSocket(server) {
  const wss = new WebSocketServer({
    server,
    path: '/ws',
  });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const token = url.searchParams.get('token');

    if (!token) {
      sendError(ws, 'Unauthorized or invalid token');
      ws.close();
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      ws.user = {
        userId: decoded.userId,
        role: decoded.role,
      };
    } catch (err) {
      sendError(ws, 'Unauthorized or invalid token');
      ws.close();
      return;
    }

    clients.add(ws);
    console.log(`WebSocket connected: ${ws.user.role} (${ws.user.userId})`);

    ws.on('message', (data) => {
      handleMessage(ws, data.toString(), clients);
    });

    ws.on('close', () => {
      clients.delete(ws);
      console.log('WebSocket disconnected');
    });

    ws.on('error', (err) => {
      console.error('WebSocket error:', err);
      clients.delete(ws);
    });
  });

  return wss;
}

module.exports = { setupWebSocket, clients };
