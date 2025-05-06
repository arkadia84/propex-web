"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function RedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace(process.env.NEXT_PUBLIC_LANDING_URL || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
