import { WebSocket, WebSocketServer } from 'ws';
import { state } from '../simulation/globalState.js';

export function setupWebSocket(wss: WebSocketServer) {
  wss.on('connection', (ws: WebSocket) => {
    // Basic ping
    ws.send(JSON.stringify({ type: 'CONNECTED', payload: { message: 'Connected to World Server' } }));
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        // ... WS Logic will be fully migrated here in Phase 2
      } catch (err) {
        console.error('WS parsing error:', err);
      }
    });
  });
}
