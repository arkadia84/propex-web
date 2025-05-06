import { createContext, useState } from "react";
import { Message, AIContextType } from "../_types/ai";
import { toast } from "sonner";
import { propexPublicAPI } from "../_libs/axios";
import socket from "../_libs/socket";

export const AIContext = createContext<AIContextType | null>(
  null
);

export const AIProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [initializingSocket, setInitializingSocket] = useState(false);

  const { environment } = useProject();
  const { memory } = useMemory();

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
    if (!environment) {
      toast.error("No environment found");
      return;
    }

    const chatApiKey = environment.apiKeys[0];

    if (!chatApiKey) {
      toast.error("No chat API key found");
      return;
    }

    const namespace = memory.data[0];

    if (!namespace) {
      toast.error("No namespace found");
      return;
    }

    try {
      const { data } = await propexPublicAPI.post(
        "/chat",
        {
          namespaceId: namespace.id,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "x-environment-id": environment.id,
            "x-api-key": chatApiKey.key,
          },
        }
      );

      setThreadId(data.data.id);
      return data.data.id;
    } catch (error) {
      console.error(error);
      toast.error("Failed to create thread");
    } finally {
      setIsCreatingThread(false);
    }
  };

  const renewThread = async () => {
    disconnectSocket();

    setThreadId(null);
    setMessages([]);

    await initializeSocket();
  };

  const sendMessage = (message: string) => {
    if (!threadId || !message.trim()) return;

    const msg = { id: null, threadId, content: message, role: "user" };
    socket.emit("chat:message", msg);
    return;
  };

  const disconnectSocket = () => {
    if (socket.connected) {
      socket.disconnect();
    }
  };

  return (
    <AIContext.Provider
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
      }}
    >
      {children}
    </AIContext.Provider>
  );
};
