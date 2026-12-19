import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [connection, setConnection] = useState("Disconnected");
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!joined) return;

    //const socket = io(SOCKET_URL);
    const socket = io(SOCKET_URL, {
      path: "/api/socket-io/socket.io",
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnection("Connected");
      socket.emit("join_chat", username);
    });
    socket.on("disconnect", () => setConnection("Disconnected"));
    socket.on("chat_message", (chatMessage) => {
      setMessages((previous) => [...previous, chatMessage]);
    });
    socket.on("system_message", (text) => {
      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-${Math.random()}`,
          username: "System",
          text,
          system: true,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("chat_message");
      socket.off("system_message");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [joined, username]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinChat = (event) => {
    event.preventDefault();
    const cleanedName = username.trim();
    if (cleanedName) (setUsername(cleanedName), setJoined(true));
  };

  const sendMessage = (event) => {
    event.preventDefault();
    const cleanedMessage = message.trim();
    if (!cleanedMessage || !socketRef.current?.connected) return;
    socketRef.current.emit("send_message", cleanedMessage);
    setMessage("");
  };

  if (!joined) {
    return (
      <main className="page">
        <section className="join-card">
          <div className="logo">💬</div>
          <h1>Live Chat System</h1>
          <p>Enter a name to join the conversation.</p>
          <form onSubmit={joinChat} className="join-form">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your name"
              maxLength={24}
              required
            />
            <button type="submit">Join chat</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="chat-card">
        <header className="chat-header">
          <div>
            <div className="logo small">💬</div>
            <div>
              <h1>Live Chat</h1>
              <p>
                Signed in as <strong>{username}</strong>
              </p>
            </div>
          </div>
          <span
            className={`status ${connection === "Connected" ? "online" : ""}`}
          >
            <span />
            {connection}
          </span>
        </header>
        <div className="messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="empty">No messages yet. Say hello 👋</div>
          )}
          {messages.map((item) => (
            <div
              key={item.id}
              className={`message-row ${item.system ? "system-row" : item.username === username ? "mine" : ""}`}
            >
              {!item.system && (
                <div className="message-name">
                  {item.username === username ? "You" : item.username}
                </div>
              )}
              <div className="bubble">{item.text}</div>
              {!item.system && <div className="message-time">{item.time}</div>}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <form className="send-form" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message…"
            maxLength={1000}
            disabled={connection !== "Connected"}
          />
          <button
            type="submit"
            disabled={!message.trim() || connection !== "Connected"}
          >
            Send ↗
          </button>
        </form>
      </section>
      <p className="hint">
        Open this app in another browser tab and join with a different name to
        test live messaging.
      </p>
    </main>
  );
}
