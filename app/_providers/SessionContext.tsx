"use client";

import { createContext, useContext, ReactNode } from "react";
import { useSession } from "next-auth/react";
import { Session } from "next-auth";

interface SessionContextType {
  session: Session | null;
  status: "loading" | "authenticated" | "unauthenticated";
  accessToken: string | undefined;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

/**
 * SessionContextProvider - Centralized session management
 *
 * This wraps the next-auth useSession hook in a single place to prevent
 * multiple session API calls across different components.
 *
 * Instead of calling useSession() in every component, use useAppSession()
 * which reads from this cached context.
 *
 * NOTE: User info is now fetched via UserProvider, not from the session.
 * Use useUser() from UserProvider to get user info.
 */
export function SessionContextProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  const value: SessionContextType = {
    session: session || null,
    status,
    accessToken: session?.accessToken,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

/**
 * useAppSession - Optimized session hook
 *
 * Use this instead of useSession() from next-auth/react
 * This reads from cached context instead of calling the session API
 *
 * NOTE: For user info, use useUser() from UserProvider instead.
 *
 * @example
 * const { status, accessToken } = useAppSession();
 */
export function useAppSession() {
  const context = useContext(SessionContext);

  if (context === undefined) {
    throw new Error("useAppSession must be used within SessionContextProvider");
  }

  return context;
}
