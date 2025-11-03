export const appConfig = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
  appUrl: process.env.NEXT_PUBLIC_APP_URL,
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL,
  isDevelopment: process.env.NEXT_PUBLIC_ENV || "development",
};
