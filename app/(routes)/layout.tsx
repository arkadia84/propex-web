"use client";

import AuthDialog from "@/app/_components/AuthDialog";
import Header from "@/app/_components/Header";
import WhatsappWidget from "@/app/_components/ui/WhatsappWidget";
import { Providers } from "@/app/providers";
import { Toaster } from "react-hot-toast";

export default function RoutesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <Header />
      {children}
      <AuthDialog />
      <Toaster />
      <WhatsappWidget />
    </Providers>
  );
}
