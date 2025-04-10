import type { Metadata } from "next";
import "../style/fonts.css";
import "../style/index.css";
import { Providers } from "./providers";
import Header from "./_components/Header";

export const metadata: Metadata = {
  title: "Propex",
  description: "Revolutionize real estate investment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Header />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
