import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.get('/', (_req, res) => res.send('Socket.IO chat server is running'));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] }
});

io.on('connection', (socket) => {
  console.log(`Connected: ${socket.id}`);
  let username = 'Guest';

  socket.on('join_chat', (name) => {
    username = String(name || 'Guest').trim().slice(0, 24) || 'Guest';
    socket.broadcast.emit('system_message', `${username} joined the chat`);
    console.log(`${username} joined (${socket.id})`);
  });

  socket.on('send_message', (text) => {
    const cleanedText = String(text || '').trim().slice(0, 1000);
    if (!cleanedText) return;

    io.emit('chat_message', {
      id: `${Date.now()}-${socket.id}`,
      username,
      text: cleanedText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  });

  socket.on('disconnect', () => {
    socket.broadcast.emit('system_message', `${username} left the chat`);
    console.log(`Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Socket.IO server listening on http://localhost:${PORT}`));
