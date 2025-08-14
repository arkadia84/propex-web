"use client";
import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { menuInvestor, menuPropertyOwner } from "../_constants/menu";
import { useGlobalContext } from "./GlobalContextProvider";

// redirecting with window.location.href to avoid page cache issue
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useGlobalContext();
  const params = useSearchParams();
  const referralCode = params.get("ref");

  useEffect(() => {
    // If user is not logged in (no token)
    if (!state.token) {
      if (pathname !== "/home" && pathname !== "/login") {
        console.log("AuthGuard - Redirecting to login (no token)");
        window.location.href = "/login";
      }
      return;
    }

    // If user is logged in but no user data yet, wait for it to load
    if (state.token && !state.user) {
      console.log("AuthGuard - Waiting for user data to load");
      return;
    }

    // If user exists but role is null/undefined
    if (
      state.user &&
      (!state.user?.role || state.user.role === null) &&
      pathname !== "/register/profile" &&
      pathname !== "/register/role" &&
      pathname !== "/register/kyc"
    ) {
      console.log("AuthGuard - Redirecting to profile (no role)");
      console.log("referralCode", referralCode);
      if (referralCode) {
        window.location.href = `/register/profile?ref=${referralCode}`;
      } else {
        window.location.href = "/register/profile";
      }
      return;
    }

    // Role-based route protection
    if (state.user?.role) {
      const role = state.user.role;

      // If role is property owner (2) and trying to access investor menu, redirect
      if (role === 2 && menuInvestor.some((path) => pathname.startsWith(path))) {
        console.log("AuthGuard - Redirecting property owner away from investor menu");
        window.location.href = "/property-owner/listings";
        return;
      }

      // If role is investor (1) and trying to access property owner menu, redirect
      if (role === 1 && menuPropertyOwner.some((path) => pathname.startsWith(path))) {
        console.log("AuthGuard - Redirecting investor away from property owner menu");
        window.location.href = "/home";
        return;
      }
    }

    // If user is logged in and has a role, redirect from login page
    if (state.token && state.user?.role && pathname === "/login") {
      const role = state.user.role;
      console.log("AuthGuard - Redirecting from login page based on role:", role);
      if (role === 1) {
        window.location.href = "/home";
      } else if (role === 2) {
        window.location.href = "/property-owner/listings";
      }
      return;
    }
  }, [router, pathname, state.token, state.user]);

  return <>{children}</>;
}
