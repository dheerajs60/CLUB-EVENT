import express from 'express';
import { state } from '../simulation/globalState.js';
import { broadcast } from '../server.js';
import { ChatMessage } from '../../../src/types.js';

export const chatRouter = express.Router();

chatRouter.post('/send', (req, res) => {
  const { teamId, teamName, playerName, playerRole, channel, zoneId, targetTeamId, content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Message content is empty' });
  }

  const newMessage: ChatMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    teamId,
    teamName,
    playerName,
    playerRole,
    channel,
    zoneId,
    targetTeamId,
    content: content.trim(),
    timestamp: Date.now(),
  };

  state.chatMessages.push(newMessage);
  
  // Prevent memory leaks from massive chat history by keeping last 500 messages
  if (state.chatMessages.length > 500) {
    state.chatMessages.shift();
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, message: newMessage });
});

// A route for fetching the full chat history if a client connects mid-game
chatRouter.get('/history', (req, res) => {
  res.json({ success: true, messages: state.chatMessages });
});
