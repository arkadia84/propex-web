"use client";

import { createContext, useContext, ReactNode, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DataUserInfo } from "@/app/_types/auth";
import { getInfo } from "@/app/_services/auth";
import { useAppSession } from "./SessionContext";

interface UserContextType {
  user: DataUserInfo | null;
  isLoading: boolean;
  error: Error | null;
  refetchUser: () => Promise<void>;
  getTmpPath: () => string | null;
  setTmpPath: (path: string | null) => void;
  removeTmpPath: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Query key for user info
export const USER_QUERY_KEY = ["user-info"] as const;

/**
 * UserProvider - Fetches and caches user info client-side
 *
 * This provider fetches user info from the API once when authenticated,
 * and caches it using React Query. This removes the need to fetch user
 * info on every session request (which was causing slow page navigations).
 */
export function UserProvider({ children }: { children: ReactNode }) {
  const { accessToken, status } = useAppSession();
  const [path, setPath] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: USER_QUERY_KEY,
    queryFn: async () => {
      const response = await getInfo();
      return response.data;
    },
    enabled: status === "authenticated" && !!accessToken,
    retry: 2,
    refetchInterval: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const refetchUser = async () => {
    queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    await refetch();
  };

  function setTmpPath(path: string | null) {
    if (window !== undefined) {
      localStorage.setItem("tmpPath", path ?? "");
    }
  }

  function getTmpPath() {
    if (window !== undefined) {
      return localStorage.getItem("tmpPath") ?? null;
    }
    return null;
  }

  function removeTmpPath() {
    if (window !== undefined) {
      localStorage.removeItem("tmpPath");
    }
  }

  const value: UserContextType = {
    user: user ?? null,
    isLoading: status === "loading" || (status === "authenticated" && isLoading),
    error: error as Error | null,
    refetchUser,
    getTmpPath,
    setTmpPath,
    removeTmpPath,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/**
 * useUser - Hook to access user info
 *
 * Use this hook to get the current user's information.
 * The data is fetched once and cached client-side.
 *
 * @example
 * const { user, isLoading, refetchUser } = useUser();
 */
export function useUser() {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error("useUser must be used within UserProvider");
  }

  return context;
}
