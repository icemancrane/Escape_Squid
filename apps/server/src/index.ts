import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { RoomManager } from './rooms/RoomManager';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const roomManager = new RoomManager(io);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', rooms: roomManager.getRoomCount() });
});

app.get('/leaderboard', (_req, res) => {
  res.json(roomManager.getLeaderboard());
});

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('room:create', (data: { name: string; character: string }) => {
    roomManager.createRoom(socket, data.name, data.character);
  });

  socket.on('room:join', (data: { code: string; name: string; character: string }) => {
    roomManager.joinRoom(socket, data.code, data.name, data.character);
  });

  socket.on('room:ready', () => {
    roomManager.playerReady(socket);
  });

  socket.on('race:input', (input) => {
    roomManager.handleInput(socket, input);
  });

  socket.on('race:score-event', (event) => {
    roomManager.handleScoreEvent(socket, event);
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    roomManager.handleDisconnect(socket);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`EscapeSquid server running on port ${PORT}`);
});
