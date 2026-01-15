import Header from '@/app/_components/landing/Header';
import Footer from '@/app/_components/landing/Footer';
import Script from 'next/script';

export function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'zh' },
    { locale: 'ru' },
  ];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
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
  );
}

