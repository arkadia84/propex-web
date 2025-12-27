"use client";

import { useHelpCrunch } from "@/app/_hooks/useHelpCrunch";
import { useEffect, useState } from "react";

interface HelpCrunchWidgetProps {
  user?: {
    email?: string;
    name?: string;
    [key: string]: any;
  };
}

export const HelpCrunchWidget: React.FC<HelpCrunchWidgetProps> = ({ user }) => {
  const { setUser, clearUser } = useHelpCrunch();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check if HelpCrunch is loaded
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

  useEffect(() => {
    if (isLoaded) {
      if (user) {
        setUser(user);
      } else {
        clearUser();
      }
    }
  }, [user, setUser, clearUser, isLoaded]);

  // For debugging - you can remove this in production
  if (process.env.NODE_ENV === 'development') {
    return (
      <div style={{ 
        position: 'fixed', 
        bottom: '10px', 
        left: '10px', 
        background: '#f0f0f0', 
        padding: '5px 10px', 
        borderRadius: '4px', 
        fontSize: '12px',
        zIndex: 9999
      }}>
        HelpCrunch: {isLoaded ? 'Loaded' : 'Loading...'}
      </div>
    );
  }

  return null; // This component doesn't render anything visible in production
};

export default HelpCrunchWidget;
