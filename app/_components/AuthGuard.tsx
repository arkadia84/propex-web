"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import CryptoJsHelper from "../_helpers/crypto-js-helper";
import { menuInvestor, menuPropertyOwner } from "../_constants/menu";

const cryptoJsHelper = new CryptoJsHelper();

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const ls = localStorage.getItem("global-state");
    const decrypLs = cryptoJsHelper.decrypt(ls || "");
    const parsedLs = ls ? JSON.parse(decrypLs) : null;

    // Logged in but role is null/undefined
    if (parsedLs?.user && (!parsedLs.user?.role || parsedLs.user.role === null) && pathname !== "/register/profile" && pathname !== "/register/role" && pathname !== "/register/kyc") {
      router.replace("/register/profile");
      return;
    }

    // Not logged in
    if (!parsedLs?.user) {
      if (pathname !== "/home") {
        router.replace("/login");
      }
      return;
    }

    // Role-based route protection
    const role = parsedLs.user?.role ?? 1; // default to investor if not set
    // If role is property owner (2) and trying to access investor menu, redirect
    if (role === 2 && menuInvestor.some(path => pathname.startsWith(path))) {
      router.replace("/property-owner/listings");
      return;
    }
    // If role is investor (1) and trying to access property owner menu, redirect
    if (role === 1 && menuPropertyOwner.some(path => pathname.startsWith(path))) {
      router.replace("/home");
      return;
    }
    // Otherwise, allow
  }, [router, pathname]);

  return <>{children}</>;
} 