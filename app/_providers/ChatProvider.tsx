"use client";

import { createContext, useState } from "react";
import { toast } from "sonner";
import { propexPublicAPI } from "../_libs/axios";
import socket from "../_libs/socket";
import { ChatContextType, Message } from "../_types/chat";

export const ChatContext = createContext<ChatContextType | null>(
  null
);

export const ChatProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [initializingSocket, setInitializingSocket] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const initializeSocket = async () => {
    if (initializingSocket || isConnected) return;

    setInitializingSocket(true);

    try {
      let activeThreadId = threadId;

      if (!activeThreadId) {
        activeThreadId = await createThread();
      }

      if (!activeThreadId) throw new Error("No thread ID available");

      socket.off("connect");
      socket.off("disconnect");
      socket.off("chat:reply");
      socket.off("chat:sent");

      socket.on("connect", () => {
        setIsConnected(true);
        socket.emit("join", activeThreadId);
      });

      socket.on("chat:sent", (msg) => {
        setMessages((prev) => [...prev, { ...msg, role: "user" }]);
      });

      socket.on("chat:reply", (msg) => {
        setMessages((prev) => [...prev, { ...msg, role: "assistant" }]);
      });

      socket.on("disconnect", () => {
        setIsConnected(false);
      });

      if (!socket.connected) {
        socket.connect();
      } else {
        socket.emit("join", activeThreadId);
        setIsConnected(true);
      }
    } catch (err) {
      console.error("❌ Socket init failed", err);
      toast.error("Socket error");
    } finally {
      setInitializingSocket(false);
    }
  };

  const createThread = async () => {
    try {
      const { data } = await propexPublicAPI.post(
        "/ai/thread",
        {},
        {
          headers: {
            "Content-Type": "application/json"
          },
        }
      );

      setThreadId(data.data);
      return data.data;
    } catch (error) {
      console.error(error);
      toast.error("Failed to create thread");
    } finally {
      setIsCreatingThread(false);
    }
  };

  const renewThread = async () => {
    setIsLoading(true);
    disconnectSocket();

    setThreadId(null);
    setMessages([]);

    await initializeSocket();
    setIsLoading(false);
  };

  const sendMessage = (message: string) => {
    if (!threadId || !message.trim()) return;

    const msg = { id: null, threadId, content: message, role: "user" };
    socket.emit("chat:message", { threadId: msg.threadId, content: msg.content });
    return;
  };

  const disconnectSocket = () => {
    if (socket.connected) {
      socket.disconnect();
    }
  };

  return (
    <ChatContext.Provider
      value={{
        threadId,
        messages,
        isCreatingThread,
        createThread,
        sendMessage,
        renewThread,
        initializeSocket,
        isConnected,
        disconnectSocket,
        isLoading,
        setIsLoading,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
