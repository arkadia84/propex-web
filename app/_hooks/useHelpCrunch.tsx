"use client";

import { useEffect, useCallback, useState } from "react";

interface HelpCrunchHook {
  openWidget: () => void;
  closeWidget: () => void;
  showWidget: () => void;
  hideWidget: () => void;
  isWidgetOpen: () => boolean;
  setUser: (user: { email?: string; name?: string; [key: string]: any }) => void;
  clearUser: () => void;
  isLoaded: boolean;
}

export const useHelpCrunch = (): HelpCrunchHook => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const checkHelpCrunch = () => {
      if (
        typeof window !== "undefined" &&
        window.HelpCrunch &&
        typeof window.HelpCrunch === "function"
      ) {
        setIsLoaded(true);
      } else {
        // Retry after a short delay
        setTimeout(checkHelpCrunch, 100);
      }
    };

    checkHelpCrunch();
  }, []);

  const openWidget = useCallback(() => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      window.HelpCrunch("openWidget");
    }
  }, []);

  const closeWidget = useCallback(() => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      window.HelpCrunch("closeWidget");
    }
  }, []);

  const showWidget = useCallback(() => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      window.HelpCrunch("showWidget");
    }
  }, []);

  const hideWidget = useCallback(() => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      window.HelpCrunch("hideWidget");
    }
  }, []);

  const isWidgetOpen = useCallback((): boolean => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      const result = window.HelpCrunch("isWidgetOpen");
      return typeof result === "boolean" ? result : false;
    }
    return false;
  }, []);

  const setUser = useCallback((user: { email?: string; name?: string; [key: string]: any }) => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      window.HelpCrunch("setUser", user);
    } else {
    }
  }, []);

  const clearUser = useCallback(() => {
    if (typeof window !== "undefined" && window.HelpCrunch) {
      window.HelpCrunch("clearUser");
    } else {
    }
  }, []);

  return {
    openWidget,
    closeWidget,
    showWidget,
    hideWidget,
    isWidgetOpen,
    setUser,
    clearUser,
    isLoaded,
  };
};
