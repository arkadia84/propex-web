import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { propexPublicAPI } from "./axios";
import { SiweMessage } from "siwe";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "google-one-tap",
      name: "Google One Tap",
      credentials: {
        credential: { label: "Credential", type: "text" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.credential) {
            return null;
          }

          const response = await propexPublicAPI.post("/auth/login", {
            provider: "google",
            credential: credentials.credential,
          });

          if (response.data?.data?.token) {
            return {
              id: response.data.data.token,
              accessToken: response.data.data.token,
              provider: "google",
              newUser: response.data.data.newUser,
            };
          }

          console.error("❌ Google One Tap: No token in response");
          return null;
        } catch (error) {
          console.error("❌ Google One Tap auth error:", error);
          return null;
        }
      },
    }),
    CredentialsProvider({
      id: "wallet",
      name: "Wallet",
      credentials: {
        message: { label: "Message", type: "text" },
        signature: { label: "Signature", type: "text" },
        nonceToken: { label: "Nonce Token", type: "text" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.message || !credentials?.signature || !credentials?.nonceToken) {
            return null;
          }

          const message = JSON.parse(credentials.message) as SiweMessage;
          
          const response = await propexPublicAPI.post("/auth/login", {
            provider: "wallet",
            message,
            signature: credentials.signature,
            nonceToken: credentials.nonceToken,
          });

          if (response.data?.data?.token) {
            return {
              id: message.address,
              accessToken: response.data.data.token,
              provider: "wallet",
              newUser: response.data.data.newUser,
            };
          }

          return null;
        } catch (error) {
          console.error("Wallet auth error:", error);
          return null;
        }
      },
    }),
    CredentialsProvider({
      id: "email",
      name: "Email",
      credentials: {
        verificationToken: { label: "Verification Token", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.verificationToken || !credentials?.otp) {
            return null;
          }

          const response = await propexPublicAPI.post("/auth/login", {
            provider: "email",
            verificationToken: credentials.verificationToken,
            otp: credentials.otp,
          });

          if (response.data?.data?.token) {
            return {
              id: credentials.verificationToken,
              accessToken: response.data.data.token,
              provider: "email",
              newUser: response.data.data.newUser,
            };
          }

          return null;
        } catch (error) {
          console.error("Email auth error:", error);
          return null;
        }
      },
    }),
    CredentialsProvider({
      id: "whatsapp",
      name: "WhatsApp",
      credentials: {
        verificationToken: { label: "Verification Token", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.verificationToken || !credentials?.otp) {
            return null;
          }

          const response = await propexPublicAPI.post("/auth/login", {
            provider: "whatsapp",
            verificationToken: credentials.verificationToken,
            otp: credentials.otp,
          });

          if (response.data?.data?.token) {
            return {
              id: credentials.verificationToken,
              accessToken: response.data.data.token,
              provider: "whatsapp",
              newUser: response.data.data.newUser,
            };
          }

          return null;
        } catch (error) {
          console.error("WhatsApp auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // All authentication is now handled in the authorize functions
      return true;
    },
    async jwt({ token, user, account }) {
      // Initial sign in
      if (user) {
        console.log("🔑 JWT callback: Storing user data in token");
        token.accessToken = user.accessToken;
        token.provider = user.provider;
        token.newUser = user.newUser;
      }

      return token;
    },
    async session({ session, token }) {
      // Send properties to the client
      if (token) {
        session.accessToken = token.accessToken as string;
        session.provider = token.provider as string;
        session.newUser = token.newUser as boolean;
      }

      // Fetch user info if we have a token
      if (session.accessToken) {
        try {
          console.log("👤 Session callback: Fetching user info...");
          const response = await propexPublicAPI.get("/auth", {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          });
          session.user = response.data.data;
          console.log("✅ User info fetched successfully:", session.user?.email);
        } catch (error) {
          console.error("❌ Error fetching user info:", error);
          // Don't throw - return session with token even if user fetch fails
          // This prevents logout when backend is temporarily unavailable
          console.warn("⚠️ Continuing with cached session data");
        }
      }

      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 30 days in seconds (2,592,000 seconds)
  },
  secret: process.env.NEXTAUTH_SECRET,
};

