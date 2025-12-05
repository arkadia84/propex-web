export type ChatContextType = {
  createThread: () => Promise<void>;
  isCreatingThread: boolean;
  threadId: string | null;
  messages: Message[];
  sendMessage: (message: string) => void;
  renewThread: () => Promise<void>;
  initializeSocket: () => Promise<void>;
  isConnected: boolean;
  disconnectSocket: () => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  socket: any;
};

export type Message = {
  messageId: string | null;
  chatId: string | null;
  threadId: string;
  content: string;
  role: string;
  error?: string;
};
