export type AIContextType = {
    createThread: () => Promise<void>;
    isCreatingThread: boolean;
    threadId: string | null;
    messages: Message[];
    sendMessage: (message: string) => void;
    renewThread: () => Promise<void>;
    initializeSocket: () => Promise<void>;
    isConnected: boolean;
    disconnectSocket: () => void;
  };
  
  export type Message = {
    id: string | null;
    threadId: string;
    content: string;
    role: string;
  };
  