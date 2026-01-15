"use client";

import { usePathname } from "next/navigation";
import Header from "@/app/_components/Header";
import WhatsappWidget from "@/app/_components/ui/WhatsappWidget";
import { Providers } from "@/app/providers";
import { Toaster } from "react-hot-toast";
import { routing } from "@/i18n/routing";

// This layout applies to routes that are NOT in [locale]
export default function RoutesLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Check if current path is a locale route
  const isLocaleRoute = routing.locales.some(
    (locale) =>
      pathname?.startsWith(`/${locale}/`) ||
      pathname === `/${locale}` ||
      pathname === "/" ||
      pathname === "/personal" ||
      pathname === "/privacy" ||
      pathname === "/learn-more" ||
      pathname === "/terms-of-service" ||
      pathname === "not-found"
  );

  // If it's a locale route, don't wrap with Providers (let [locale]/layout handle it)
  if (isLocaleRoute) {
    return <>{children}</>;
  }

  // For non-locale routes, wrap with Providers, Header, etc.
  return (
    <Providers>
      <Header />
      {children}
      <Toaster />
      <WhatsappWidget />
    </Providers>
  );
}
