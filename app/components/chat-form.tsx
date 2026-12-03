"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type ChatMessage = {
  nickname: string;
  text: string;
  sentAtUtc: string;
};

type ServerEvent =
  | { type: "history"; messages: ChatMessage[] }
  | { type: "message"; message: ChatMessage }
  | { type: "system"; text: string };

export function ChatRoom({ nickname }: { nickname: string }) {
  const socketRef = useRef<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<
    "connecting" | "connected" | "disconnected" | "unconfigured"
  >("connecting");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const connected = connectionStatus === "connected";

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_CHAT_WS_URL;
    if (!url) {
      setConnectionStatus("unconfigured");
      return;
    }

    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "join", nickname }));
      setConnectionStatus("connected");
    };

    socket.onmessage = ({ data }) => {
      const event = JSON.parse(data) as ServerEvent;
      if (event.type === "history") setMessages(event.messages);
      if (event.type === "message") {
        setMessages(current => [...current, event.message]);
      }
    };

    socket.onclose = () => setConnectionStatus("disconnected");
    socket.onerror = () => setConnectionStatus("disconnected");

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [nickname]);

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();
    const socket = socketRef.current;

    if (!message || socket?.readyState !== WebSocket.OPEN) return;

    socket.send(JSON.stringify({ type: "message", text: message }));
    setText("");
  }

  return (
    <section className="chat-room">
      <p className={`chat-status chat-status-${connectionStatus}`} role="status">
        {connectionStatus === "connected" && `Connected as ${nickname}`}
        {connectionStatus === "connecting" && "Connecting…"}
        {connectionStatus === "disconnected" && "Disconnected. Please try again later."}
        {connectionStatus === "unconfigured" && "Chat is temporarily unavailable."}
      </p>

      <div className="chat-messages" aria-live="polite" aria-label="Chat messages">
        {messages.map((message, index) => (
          <p key={`${message.sentAtUtc}-${index}`}>
            <strong>{message.nickname}</strong>: {message.text}
          </p>
        ))}
      </div>

      <form onSubmit={sendMessage}>
        <input
          value={text}
          onChange={event => setText(event.target.value)}
          maxLength={2000}
          disabled={!connected}
          aria-label="Message"
          placeholder={connected ? "Write a message…" : "Waiting for connection…"}
        />
        <button disabled={!connected || !text.trim()}>Send</button>
      </form>
    </section>
  );
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="chat-widget">
      {isOpen && (
        <section
          className="chat-panel"
          id="chat-panel"
          role="dialog"
          aria-labelledby="chat-panel-title"
        >
          <header className="chat-panel-header">
            <div>
              <h2 id="chat-panel-title">Chat with Chad</h2>
              <p>Ask a question or start a conversation.</p>
            </div>
            <button
              className="chat-close"
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                <path
                  d="m5 5 10 10M15 5 5 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </header>
          <ChatRoom nickname="Website visitor" />
        </section>
      )}
      <button
        className="chat-launcher"
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="m6 6 12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M8 11.5h8M8 14.5h5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}