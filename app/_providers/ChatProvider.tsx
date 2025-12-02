"use client";

import { createContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { propexAPI } from "../_libs/axios";
import { ChatContextType, Message } from "../_types/chat";
import { getSocket } from "../_libs/socket";
import { usePathname } from "next/navigation";

export const ChatContext = createContext<ChatContextType | null>(null);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [initializingSocket, setInitializingSocket] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socket, setSocket] = useState<any>(null);
  const pathname = usePathname();

  useEffect(() => {
    const segments = pathname.split("/");
    const maybeThreadId = segments[segments.length - 1];

    // Basic UUID v4 pattern check (optional but safe)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (uuidRegex.test(maybeThreadId)) {
      setThreadId(maybeThreadId);
    }
  }, [pathname]);

  useEffect(() => {
    const initSocket = async () => {
      const socketInstance = await getSocket();
      if (socketInstance) setSocket(socketInstance);
    };
    initSocket();
  }, []);

  const getThreadIdFromURL = () => {
    const segments = pathname.split("/");
    const maybeThreadId = segments[segments.length - 1];
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(maybeThreadId) ? maybeThreadId : null;
  };

  const initializeSocket = async () => {
    if (initializingSocket || isConnected || !socket) {
      console.warn("⚠️ Socket already initialized or unavailable");
      return;
    }
    setInitializingSocket(true);

    try {
      let activeThreadId = threadId || getThreadIdFromURL();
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

      socket.on("chat:sent", (msg: any) => {
        setMessages((prev) => [...prev, { ...msg, role: "user" }]);
      });

      socket.on("chat:reply", (msg: any) => {
        setMessages((prev) => [...prev, { ...msg, role: "assistant" }]);
      });

      socket.on("chat:error", (msg: any) => {
        setMessages((prev) => [...prev, { ...msg, role: "error" }]);
      });

      socket.on("disconnect", () => {
        setIsConnected(false);
      });

      if (!socket.connected) {
        socket.connect();
        setThreadId(activeThreadId);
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
    setIsCreatingThread(true);
    try {
      const { data } = await propexAPI.post(
        "/ai/thread",
        {},
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return data.data;
    } catch (error) {
      console.error(error);
      toast.error("Failed to create thread");
      return null;
    } finally {
      setIsCreatingThread(false);
    }
  };

  const renewThread = async () => {
    setIsLoading(true);

    await disconnectSocket();

    const newThreadId = await createThread();
    if (!newThreadId) {
      toast.error("Failed to create new chat thread");
      setIsLoading(false);
      return;
    }

    setThreadId(newThreadId);
    setMessages([]);
    await initializeSocket();
    setIsLoading(false);
  };

  const sendMessage = (message: string) => {
    if (!threadId || !message.trim() || !socket) return;

    const msg = { id: null, threadId, content: message, role: "user" };
    socket.emit("chat:message", {
      threadId: msg.threadId,
      content: msg.content,
    });
  };

  const disconnectSocket = () => {
    return new Promise<void>((resolve) => {
      if (socket && socket.connected) {
        socket.once("disconnect", () => {
          resolve();
        });
        socket.disconnect();
      } else {
        resolve();
      }
    });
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
        socket,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
