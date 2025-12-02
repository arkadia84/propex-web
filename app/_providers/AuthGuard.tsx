"use client";
import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { menuInvestor, menuPropertyOwner } from "../_constants/menu";
import { useAppSession } from "./SessionContext";
import { useUser } from "./UserProvider";

// redirecting with window.location.href to avoid page cache issue
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAppSession();
  const { user, isLoading: isUserLoading } = useUser();
  const params = useSearchParams();
  const referralCode = params.get("ref");

  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading" || isUserLoading;

  useEffect(() => {
    
    // Wait for session to load
    if (isLoading) {
      return;
    }

    // If user is not logged in
    if (!isAuthenticated) {
      if (pathname !== "/home" && pathname !== "/login") {
        window.location.href = "/login";
      }
      return;
    }

    // If user is logged in but no user data yet, wait for it to load
    if (isAuthenticated && !user) {
      return;
    }

    // If user exists but role is null/undefined
    if (
      user &&
      (!user?.role || user.role === null) &&
      pathname !== "/register/profile" &&
      pathname !== "/register/role" &&
      pathname !== "/register/kyc"
    ) {
      if (referralCode) {
        window.location.href = `/register/profile?ref=${referralCode}`;
      } else {
        window.location.href = "/register/profile";
      }
      return;
    }

    // Role-based route protection
    if (user?.role) {
      const role = user.role;

      // If role is property owner (2) and trying to access investor menu, redirect
      if (role === 2 && menuInvestor.some((path) => pathname.startsWith(path))) {
        window.location.href = "/property-owner/listings";
        return;
      }

      // If role is investor (1) and trying to access property owner menu, redirect
      if (role === 1 && menuPropertyOwner.some((path) => pathname.startsWith(path))) {
        window.location.href = "/home";
        return;
      }
    }

    // If user is logged in and has a role, redirect from login page
    if (isAuthenticated && user?.role && pathname === "/login") {
      const role = user.role;
      
      if (role === 1) {
        window.location.href = "/home";
      } else if (role === 2) {
        window.location.href = "/property-owner/listings";
      }
      return;
    }
  }, [router, pathname, isAuthenticated, user, isLoading]);

  return <>{children}</>;
}
