import { useContext } from "react";
import { ChatContext } from "../_providers/ChatProvider";

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
