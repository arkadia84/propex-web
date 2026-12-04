// The Ocean Views – Tower 1 demo project (dev.propex.app only).
// Everything the demo shows about the project lives here, so it is easy to change in one place.

export const OCEAN_VIEWS = {
  slug: "the-ocean-views",
  path: "/project/the-ocean-views",
  name: "The Ocean Views – Tower 1",
  location: "Pecatu, Uluwatu, Bali",
  // Apartments of this project are the properties whose customUrl starts with this prefix.
  customUrlPrefix: "ocean-views-",
  totalUnits: 33,
  pricePerUnitUSD: 90000,
  completion: "Completion targeted Nov 2027",
  ownership: "Leasehold",
  disclaimer: "Illustrative preview. Details subject to confirmation. Not an offer to sell.",
  // Static photos in /public/demo/ocean-views (the owner's photos, WebP, metadata stripped).
  heroImage: "/demo/ocean-views/hero.webp",
  gallery: [
    "/demo/ocean-views/photo-01.webp",
    "/demo/ocean-views/photo-02.webp",
    "/demo/ocean-views/photo-03.webp",
    "/demo/ocean-views/photo-04.webp",
    "/demo/ocean-views/photo-05.webp",
  ],
} as const;

// Seller dashboard only (never on buyer pages): Propex platform fee shown per sale.
// Display only — it does not change any payment, wallet or smart-contract logic.
// Set NEXT_PUBLIC_DEMO_SELLER_FEE_PERCENT=0 (or change the default here) to hide the fee breakdown.
export const DEMO_SELLER_FEE_PERCENT = Number(
  process.env.NEXT_PUBLIC_DEMO_SELLER_FEE_PERCENT ?? 10
);

export const isOceanViewsUnit = (customUrl?: string | null) =>
  !!customUrl && customUrl.startsWith(OCEAN_VIEWS.customUrlPrefix);

/** "ocean-views-t1-01-123" -> "T1-01" */
export const getOceanViewsUnitCode = (customUrl?: string | null) => {
  const match = customUrl?.match(/^ocean-views-(t\d+)-(\d+)/i);
  return match ? `${match[1].toUpperCase()}-${match[2]}` : "";
};

/** Legal holder of the apartment: one series of the Wyoming series LLC. */
export const getOceanViewsSeriesName = (customUrl?: string | null) => {
  const code = getOceanViewsUnitCode(customUrl);
  return code ? `The Ocean Views Tower 1 LLC – Series ${code}` : "";
};

/**
 * Seeded photo URLs point at dev.propex.app; serve them from whichever site is showing the page
 * (full URL, the gallery needs one). Rows seeded before the photos became WebP still say .jpg.
 */
export const toLocalDemoPhoto = (url: string) => {
  const index = url.indexOf("/demo/ocean-views/");
  if (index < 0) return url;
  const path = url.slice(index).replace(/\.jpg$/i, ".webp");
  const base = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? url.slice(0, index);
  return `${base}${path}`;
};

/**
 * Sample legal documents (PDF, watermarked "SAMPLE", placeholders in brackets) in
 * /public/demo/ocean-views/docs. Five are for the whole project; each apartment also has its own.
 */
const DOCS_PATH = "/demo/ocean-views/docs";
export const OCEAN_VIEWS_PROJECT_DOCUMENTS = [
  { title: "Land Lease Agreement", file: "01-land-lease-agreement.pdf" },
  { title: "PT PMA – Tower Ownership", file: "02-pt-pma-tower-ownership.pdf" },
  { title: "PT PMA Shares – 99.99% / 0.01%", file: "03-pt-pma-shareholding.pdf" },
  { title: "Revenue Share Agreement", file: "04-revenue-share-agreement.pdf" },
  { title: "Series LLC – 10% of Master LLC", file: "05-series-llc-master-interest.pdf" },
] as const;

const siteBase = () =>
  typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "");

/** Documents for the project page, or for one apartment (project documents + its economic rights). */
export const getOceanViewsDocuments = (customUrl?: string | null) => {
  const base = siteBase();
  const docs: { title: string; url: string }[] = OCEAN_VIEWS_PROJECT_DOCUMENTS.map((d) => ({
    title: d.title,
    url: `${base}${DOCS_PATH}/${d.file}`,
  }));
  const code = getOceanViewsUnitCode(customUrl);
  if (code) {
    docs.push({
      title: `Economic Rights – Apartment ${code}`,
      url: `${base}${DOCS_PATH}/unit-${code.toLowerCase()}-economic-rights.pdf`,
    });
  }
  return docs;
};
