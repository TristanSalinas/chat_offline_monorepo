import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { SocketMessage } from "../types/Socket.type";
import { useNavigate } from "react-router-dom";

const WebSocketContext = createContext<{
  sendSocketMessage: (socketMessage: SocketMessage) => void;
  socketMessages: SocketMessage[];
  isConnected: boolean;
} | null>(null);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const ws = useRef<WebSocket | null>(null);
  const [socketMessages, setsocketMessages] = useState<SocketMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const token = localStorage.getItem("token");
  useEffect(() => {
    if (!token) {
      return;
    }

    const socket = new WebSocket(
      `ws://localhost:3000/chat?token=${encodeURIComponent(token)}`
    );

    ws.current = socket;

    socket.onopen = () => {
      console.log("✅ Connected to WebSocket");
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setsocketMessages((prev) => [...prev, message]);
    };

    socket.onclose = () => {
      alert("Ooops, on a perdu le serveur... Reconnectez vous !");
      setIsConnected(false);
      navigate("/");
    };
    return () => {
      // Temporarily remove the onclose handler before closing
      socket.onclose = null;
      socket.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const sendSocketMessage = (message: SocketMessage) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  };

  return (
    <WebSocketContext.Provider
      value={{
        sendSocketMessage,
        socketMessages,
        isConnected,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context)
    throw new Error("useWebSocket must be used within WebSocketProvider");
  return context;
}
