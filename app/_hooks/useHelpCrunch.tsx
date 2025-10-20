"use client";

import { useEffect, useCallback, useState } from 'react';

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
      if (typeof window !== 'undefined' && window.HelpCrunch && typeof window.HelpCrunch === 'function') {
        setIsLoaded(true);
      } else {
        // Retry after a short delay
        setTimeout(checkHelpCrunch, 100);
      }
    };

    checkHelpCrunch();
  }, []);

  const openWidget = useCallback(() => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      window.HelpCrunch('openWidget');
      console.log('HelpCrunch: Opening widget');
    } else {
      console.warn('HelpCrunch is not loaded. Cannot open widget.');
    }
  }, []);

  const closeWidget = useCallback(() => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      window.HelpCrunch('closeWidget');
      console.log('HelpCrunch: Closing widget');
    } else {
      console.warn('HelpCrunch is not loaded. Cannot close widget.');
    }
  }, []);

  const showWidget = useCallback(() => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      window.HelpCrunch('showWidget');
      console.log('HelpCrunch: Showing widget');
    } else {
      console.warn('HelpCrunch is not loaded. Cannot show widget.');
    }
  }, []);

  const hideWidget = useCallback(() => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      window.HelpCrunch('hideWidget');
      console.log('HelpCrunch: Hiding widget');
    } else {
      console.warn('HelpCrunch is not loaded. Cannot hide widget.');
    }
  }, []);

  const isWidgetOpen = useCallback((): boolean => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      const result = window.HelpCrunch('isWidgetOpen');
      return typeof result === 'boolean' ? result : false;
    }
    return false;
  }, []);

  const setUser = useCallback((user: { email?: string; name?: string; [key: string]: any }) => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      window.HelpCrunch('setUser', user);
      console.log('HelpCrunch: User set', user);
    } else {
      console.warn('HelpCrunch is not loaded. Cannot set user.');
    }
  }, []);

  const clearUser = useCallback(() => {
    if (typeof window !== 'undefined' && window.HelpCrunch) {
      window.HelpCrunch('clearUser');
      console.log('HelpCrunch: User cleared');
    } else {
      console.warn('HelpCrunch is not loaded. Cannot clear user.');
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
