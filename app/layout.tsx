import type { Metadata } from "next";
import { openSans, poppins } from '@/app/_helpers/font';
import "../style/index.css";
// import Script from "next/script";
// import { Web3Provider } from "./_providers/Web3Provider";
import Header from "./_components/Header";
import { Providers } from "./providers";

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
      {/* <head>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="beforeInteractive"
        />
      </head> */}
      <body suppressHydrationWarning>
        {/* <Web3Provider> */}
          <Providers>
            <Header />
            {children}
          </Providers>
        {/* </Web3Provider> */}
      </body>
    </html>
  );
}
