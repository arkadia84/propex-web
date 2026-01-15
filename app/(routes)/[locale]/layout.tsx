import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import Header from '@/app/_components/landing/Header';
import Footer from '@/app/_components/landing/Footer';
import Script from 'next/script';
import '@/style/landing-index.css';
import '@/style/fonts.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  const paramLocale = resolvedParams?.locale;
  
  // Ensure that the incoming `locale` is valid, fallback to default
  const locale = paramLocale && routing.locales.includes(paramLocale as any) 
    ? paramLocale 
    : routing.defaultLocale;

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <section className="relative min-h-screen w-full flex-col items-center justify-between">
        <Header />
          {children}
          {/* Beehiiv Attribution Script */}
          <Script
            src="https://subscribe-forms.beehiiv.com/attribution.js"
            async
            strategy="afterInteractive"
          />
        <Footer />
      </section>
    </NextIntlClientProvider>
  );
}

