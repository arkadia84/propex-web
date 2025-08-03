import type { Metadata } from "next";
import { openSans, poppins } from "@/app/_helpers/font";
import "../style/index.css";
import Script from "next/script";
// import { Web3Provider } from "./_providers/Web3Provider";
import Header from "./_components/Header";
import { Providers } from "./providers";
import { EmailPopup } from "./_components/EmailPopup";
import { Toaster } from "react-hot-toast";
import "quill/dist/quill.snow.css";
import { appConfig } from "./_libs/config";

export const metadata: Metadata = {
  title: "Propex",
  description: "Revolutionize real estate investment",
  metadataBase: new URL(appConfig.appUrl || "https://propex.app"),
  openGraph: {
    images: [
      {
        url: "/images/propex-og.png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${openSans.variable} ${poppins.variable}`}>
      <head>
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body suppressHydrationWarning>
        {/* <Web3Provider> */}
        <Providers>
          <Header />
          {children}
          <EmailPopup />
          <Toaster />
        </Providers>
        {/* </Web3Provider> */}

        {/* HelpCrunch Settings */}
        <Script id="helpcrunch-settings" strategy="beforeInteractive">
          {`
            window.helpcrunchSettings = {
                organization: 'propex',
                appId: 'e47f34d0-abdf-4ef3-94f8-a7a97632a548',
              };
          `}
        </Script>

        {/* HelpCrunch Script Loader */}
        <Script id="helpcrunch-loader" strategy="afterInteractive">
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
        </Script>
      </body>
    </html>
  );
}
