import { openSans, poppins } from "@/app/_helpers/font";
import type { Metadata } from "next";
import "../style/index.css";
import "quill/dist/quill.snow.css";
import { Toaster } from "react-hot-toast";
import Header from "./_components/Header";
import { appConfig } from "./_libs/config";
import { Providers } from "./providers";
import WhatsappWidget from "./_components/WhatsappWidget";

function getFavicon(): string {
  const env = process.env.NEXT_PUBLIC_ENV;
  if (env === "beta") {
    return "/favicon-beta.ico";
  } else if (env === "development" || env === "dev") {
    return "/favicon-dev.ico";
  }
  return "/favicon-dev.ico";
}

export function generateMetadata(): Metadata {
  const favicon = getFavicon();
  return {
    title: "Propex",
    description: "Revolutionize real estate investment",
    metadataBase: new URL(appConfig.appUrl || "https://propex.app"),
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
    openGraph: {
      images: [
        {
          url: "/images/propex-og.png",
        },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const favicon = getFavicon();

  return (
    <html lang="en" className={`${openSans.variable} ${poppins.variable}`}>
      <head>
        {/* <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" /> */}
        <link rel="icon" href={favicon} />
        {/* <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" /> */}
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body suppressHydrationWarning>
        {/* <Web3Provider> */}
        <Providers>
          <Header />
          {children}
          <Toaster />
          <WhatsappWidget />
          {/* <HelpCrunchWidget /> */}
        </Providers>
        {/* </Web3Provider> */}

        {/* HelpCrunch Settings */}
        {/* Disabled for now */}
        {/* <Script id="helpcrunch-settings" strategy="beforeInteractive">
          {`
            window.helpcrunchSettings = {
                organization: 'propexapp',
                appId: 'd7c2f644-3bd5-4f04-afb0-1539af314be4',
                loadImmediately: true,
                enableWidget: true
              };
          `}
        </Script> */}

        {/* HelpCrunch Script Loader */}
        {/* Disabled for now */}
        {/* <Script id="helpcrunch-loader" strategy="afterInteractive">
          {`
              (function(w,d){
                var hS=w.helpcrunchSettings;
                if(!hS||!hS.organization){return;}
                var widgetSrc='https://embed.helpcrunch.com/sdk.js';
                w.HelpCrunch=function(){w.HelpCrunch.q.push(arguments)};
                w.HelpCrunch.q=[];
                function r(){
                  if (d.querySelector('script[src="' + widgetSrc + '"]')) { return; }
                  var s=d.createElement('script');
                  s.async=1;
                  s.type='text/javascript';
                  s.src=widgetSrc;
                  (d.body||d.head).appendChild(s);
                }
                if(d.readyState === 'complete' || hS.loadImmediately){
                  r();
                } else if(w.attachEvent){
                  w.attachEvent('onload',r);
                } else {
                  w.addEventListener('load',r,false);
                }
              })(window, document);
          `}
        </Script> */}
      </body>
    </html>
  );
}
