import type { Metadata } from "next";
import { EXAMPLE_PROJECT } from "@/app/_data/exampleProject";

const description = `${EXAMPLE_PROJECT.totalUnits} apartments in ${EXAMPLE_PROJECT.location}. ${EXAMPLE_PROJECT.disclaimer}`;

export const metadata: Metadata = {
  title: `${EXAMPLE_PROJECT.name} | Propex`,
  description,
  // Demo page: keep it out of search engines.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: {
    title: `${EXAMPLE_PROJECT.name} | Propex`,
    description,
    images: [{ url: EXAMPLE_PROJECT.heroImage, width: 1920, height: 1027 }],
  },
};

export default function ExampleProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
