"use client";
import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { menuInvestor, menuPropertyOwner } from "../_constants/menu";
import { useSession } from "next-auth/react";

// redirecting with window.location.href to avoid page cache issue
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const params = useSearchParams();
  const referralCode = params.get("ref");

  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";
  const user = session?.user;

  useEffect(() => {
    console.log("🛡️ AuthGuard - Status:", { status, pathname, hasUser: !!user, userRole: user?.role });
    
    // Wait for session to load
    if (isLoading) {
      console.log("⏳ AuthGuard - Loading session...");
      return;
    }

    // If user is not logged in
    if (!isAuthenticated) {
      if (pathname !== "/home" && pathname !== "/login") {
        console.log("❌ AuthGuard - Not authenticated, redirecting to login");
        window.location.href = "/login";
      }
      return;
    }

    // If user is logged in but no user data yet, wait for it to load
    if (isAuthenticated && !user) {
      console.log("⏳ AuthGuard - Authenticated but waiting for user data...");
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
      console.log("👤 AuthGuard - User has no role, redirecting to registration");
      console.log("referralCode", referralCode);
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
    if (isAuthenticated && user?.role && pathname === "/login") {
      const role = user.role;
      console.log("✅ AuthGuard - User already logged in, redirecting from /login to:", role === 1 ? "/home" : "/property-owner/listings");
      if (role === 1) {
        window.location.href = "/home";
      } else if (role === 2) {
        window.location.href = "/property-owner/listings";
      }
      return;
    }
    
    console.log("✅ AuthGuard - All checks passed");
  }, [router, pathname, isAuthenticated, user, isLoading]);

  return <>{children}</>;
}
