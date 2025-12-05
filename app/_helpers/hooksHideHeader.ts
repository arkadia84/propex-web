import { useEffect, useState } from "react";

export function useHideHeaderModal(breakpoint = 768): boolean {
  const [hideHeader, setHideHeader] = useState<boolean>(() => {
    if (typeof window === "undefined") return true; // SSR default desktop
    return window.innerWidth >= breakpoint;
  });

  useEffect(() => {
    const handleResize = () => {
      setHideHeader(window.innerWidth >= breakpoint);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [breakpoint]);

  return hideHeader;
}
