"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { menuInvestor, menuPropertyOwner } from "../_constants/menu";
import { useAppSession } from "./SessionContext";
import { useUser } from "./UserProvider";
import { useGlobalContext } from "./GlobalContextProvider";

// redirecting with window.location.href to avoid page cache issue
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAppSession();
  const { user, isLoading: isUserLoading, getTmpPath } = useUser();
  const { state: globalState } = useGlobalContext();
  const params = useSearchParams();
  const referralCode = params.get("ref");

  // Track if we've already redirected to prevent multiple redirects
  const hasRedirected = useRef(false);

  const isAuthenticated = status === "authenticated";
  const isBasePath = pathname === "/";
  const isPublicPropertyDetail = pathname.startsWith("/property/");
  const isPublicProjectPage = pathname.startsWith("/project/");
  // Also wait if authenticated but user data hasn't loaded yet
  const isLoading = status === "loading" || isUserLoading || (isAuthenticated && !user);

  useEffect(() => {
    // Reset redirect flag when pathname changes
    hasRedirected.current = false;
  }, [pathname]);

  useEffect(() => {
    // Prevent multiple redirects
    if (hasRedirected.current) {
      return;
    }

    // Wait for session and user data to load
    if (isLoading) {
      return;
    }

    if (isBasePath) {
      hasRedirected.current = true;
      window.location.href = "/home";
      return;
    }

    // If user is not logged in
    if (!isAuthenticated) {
      const isAllowedGuestRoute =
        pathname === "/home" ||
        pathname === "/login" ||
        isPublicPropertyDetail ||
        isPublicProjectPage;
      if (!isAllowedGuestRoute) {
        hasRedirected.current = true;
        window.location.href = "/login";
      }
      return;
    }

    // User must exist and have loaded at this point (due to isLoading check above)
    if (!user) {
      return;
    }

    // If user exists but role is null/undefined (not 0, which would be falsy but valid)
    // Use explicit null/undefined check instead of !user.role
    if (
      (user.role === null || user.role === undefined) &&
      pathname !== "/register/profile" &&
      pathname !== "/register/role" &&
      pathname !== "/register/kyc"
    ) {
      hasRedirected.current = true;
      if (referralCode) {
        window.location.href = `/register/profile?ref=${referralCode}`;
      } else {
        window.location.href = "/register/profile";
      }
      return;
    }

    // Role-based route protection (only if user has a role)
    if (user.role) {
      const role = user.role;

      // If role is property owner (2) and trying to access investor menu
      if (role === 2 && menuInvestor.some((path) => pathname.startsWith(path))) {
        // Allow access only if seller is explicitly accessing buyer pages (must be true)
        // If undefined or false, redirect immediately
        if (globalState.isSellerAccessingBuyerPages !== true) {
          hasRedirected.current = true;
          window.location.href = "/property-owner/listings";
          return;
        }
        // If isSellerAccessingBuyerPages is true, allow access to buyer pages
      }

      // If role is investor (1) and trying to access property owner menu, redirect
      if (role === 1 && menuPropertyOwner.some((path) => pathname.startsWith(path))) {
        hasRedirected.current = true;
        window.location.href = "/home";
        return;
      }
    }

    // If user is logged in and has a role, redirect from login page
    if (user.role && pathname === "/login") {
      hasRedirected.current = true;
      const role = user.role;

      if (role === 1) {
        const tmpPath = getTmpPath();
        if (tmpPath) {
          window.location.href = tmpPath;
          // removeTmpPath();
        } else {
          window.location.href = "/home";
        }
      } else if (role === 2) {
        window.location.href = "/property-owner/listings";
      }
      return;
    }
  }, [router, pathname, isAuthenticated, user, isLoading, referralCode, globalState.isSellerAccessingBuyerPages]);

  return <>{children}</>;
}
