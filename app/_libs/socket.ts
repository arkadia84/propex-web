import { io, Socket } from "socket.io-client";
import { appConfig } from "./config";
import { getSession } from "next-auth/react";

let socket: Socket | null = null;

export const getSocket = async (): Promise<Socket | null> => {
  if (typeof window === "undefined") {
    return null;
  }

  if (socket?.connected) return socket;

  // Get token from next-auth session
  const session = await getSession();
  const token = session?.accessToken || null;

  if (!token) {
    console.warn("No authentication token found for socket connection");
    return null;
  }

  // Disconnect old socket if exists
  if (socket) {
    socket.disconnect();
  }

  socket = io(appConfig.socketUrl, {
    transports: ["websocket"],
    autoConnect: false,
    auth: {
      token: `${token}`,
    },
  });

  return socket;
};

// Helper function to reinitialize socket with fresh token
export const reconnectSocket = async (): Promise<Socket | null> => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  return getSocket();
};
