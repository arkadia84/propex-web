import { io, Socket } from "socket.io-client";
import { appConfig } from "./config";
import { isJsonString } from "../_helpers";
import CryptoJsHelper from "../_helpers/crypto-js-helper";

let socket: Socket | null = null;

export const getSocket = (): Socket | null => {
  if (typeof window === "undefined") {
    localStorage.debug = "*";
    return null;
  }

  if (socket) return socket;

  const cryptoJsHelper = new CryptoJsHelper();
  const ls = localStorage.getItem("global-state");
  const decrypLs = cryptoJsHelper.decrypt(ls || "");
  let token = null;

  if (isJsonString(decrypLs)) {
    const parsed = JSON.parse(decrypLs);
    token = parsed.token;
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
