import { io, Socket } from "socket.io-client";
import { appConfig } from "./config";

let socket: Socket | null = null;

export const getNotificationSocket = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (socket) return socket;
  socket = io(appConfig.socketUrl, {
    transports: ["websocket"],
    autoConnect: true,
  });
  return socket;
}; 