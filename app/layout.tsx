import type { Metadata } from "next";
import "../style/index.css";
import { Providers } from "./providers";
import Header from "./_components/Header";
import { openSans, poppins } from '@/app/_helpers/font';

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
    <html lang="en" className={`${openSans.variable} ${poppins.variable}`}>
      <body suppressHydrationWarning>
        <Header />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
