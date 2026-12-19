import http from "node:http";
import { Server } from "socket.io";

const server = http.createServer();

const io = new Server(server, {
  path: "/api/socket-io/socket.io",
  cors: {
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`Connected: ${socket.id}`);

  let username = "Guest";

  socket.on("join_chat", (name) => {
    username =
      String(name || "Guest")
        .trim()
        .slice(0, 24) || "Guest";

    socket.broadcast.emit("system_message", `${username} joined the chat`);
  });

  socket.on("send_message", (text) => {
    const cleanedText = String(text || "")
      .trim()
      .slice(0, 1000);

    if (!cleanedText) return;

    io.emit("chat_message", {
      id: `${Date.now()}-${socket.id}`,
      username,
      text: cleanedText,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  });

  socket.on("disconnect", () => {
    socket.broadcast.emit("system_message", `${username} left the chat`);
  });
});

export default server;
