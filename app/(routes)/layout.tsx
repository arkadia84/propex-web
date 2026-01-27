"use client";

import Header from "@/app/_components/Header";
import WhatsappWidget from "@/app/_components/ui/WhatsappWidget";
import { Providers } from "@/app/providers";
import { Toaster } from "react-hot-toast";


// This layout applies to routes that are NOT in [locale]
export default function RoutesLayout({
  children,
}: {
  children: React.ReactNode;
}) {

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
