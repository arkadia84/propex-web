"use client";

import { createContext, ReactNode, useContext, useState } from "react";

interface AuthDialogContextType {
  isOpen: boolean;
  openAuthDialog: () => void;
  closeAuthDialog: () => void;
}

const AuthDialogContext = createContext<AuthDialogContextType>({
  isOpen: false,
  openAuthDialog: () => {},
  closeAuthDialog: () => {},
});

export const useAuthDialog = () => useContext(AuthDialogContext);

export function AuthDialogProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <AuthDialogContext.Provider
      value={{
        isOpen,
        openAuthDialog: () => setIsOpen(true),
        closeAuthDialog: () => setIsOpen(false),
      }}
    >
      {children}
    </AuthDialogContext.Provider>
  );
}
