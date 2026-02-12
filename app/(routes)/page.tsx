"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function RedirectPage() {
  const router = useRouter();
  useEffect(() => {
    // router.replace(process.env.NEXT_PUBLIC_LANDING_URL || "");
    router.replace("/home");
  }, []);
  return null;
}
