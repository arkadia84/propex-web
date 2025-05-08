import { io } from "socket.io-client";
import { appConfig } from "./config";

const socket = io(appConfig.socketUrl, {
  transports: ["websocket"],
  autoConnect: true,
});

export default socket;
