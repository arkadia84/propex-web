import type { Metadata } from "next";
import { OCEAN_VIEWS } from "@/app/_data/oceanViews";

const description = `${OCEAN_VIEWS.totalUnits} apartments in ${OCEAN_VIEWS.location}. ${OCEAN_VIEWS.disclaimer}`;

export const metadata: Metadata = {
  title: `${OCEAN_VIEWS.name} | Propex`,
  description,
  // Demo page: keep it out of search engines.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: {
    title: `${OCEAN_VIEWS.name} | Propex`,
    description,
    images: [{ url: OCEAN_VIEWS.heroImage, width: 1920, height: 1027 }],
  },
};

export default function OceanViewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
