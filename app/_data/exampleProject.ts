// Contoh Residences: a made-up example project (dev.propex.app only). "Contoh" is Indonesian for "example".
// Everything the example shows lives here, so it is easy to change in one place.

// Free Unsplash License photos (not Unsplash+), checked on unsplash.com on 23 Dec 2026.
// Photographers: Spacejoy, dada design, Frames For Your Heart, Huy Nguyen, Kam Idris.
const photo = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?fm=webp&q=75&w=${width}&auto=format&fit=crop`;

export const EXAMPLE_PROJECT = {
  slug: "contoh-residences",
  path: "/project/contoh-residences",
  name: "Contoh Residences",
  tag: "Example project",
  location: "Uluwatu, Bali",
  // Apartments of this project are the properties whose customUrl starts with this prefix.
  // Internal code only, never shown. The backend resale rules use the same prefix
  // (resale_service.ts), so change it in both places or not at all.
  customUrlPrefix: "ocean-views-",
  totalUnits: 33,
  pricePerUnitUSD: 90000,
  ownership: "Leasehold",
  disclaimer:
    "Contoh Residences is a made-up project, used to show how Propex works. Prices and documents are samples and photos are for illustration. Not an offer to sell.",
  heroImage: photo("1616486338812-3dadae4b4ace", 1920),
  gallery: [
    photo("1653972233229-1b8c042d6d8e"),
    photo("1512918728675-ed5a9ecdebfd"),
    photo("1616486338812-3dadae4b4ace"),
    photo("1628592102751-ba83b0314276"),
    photo("1586023492125-27b2c045efd7"),
  ],
} as const;

// Seller dashboard only (never on buyer pages): Propex platform fee shown per sale.
// Display only — it does not change any payment, wallet or smart-contract logic.
// Set NEXT_PUBLIC_DEMO_SELLER_FEE_PERCENT=0 (or change the default here) to hide the fee breakdown.
export const DEMO_SELLER_FEE_PERCENT = Number(
  process.env.NEXT_PUBLIC_DEMO_SELLER_FEE_PERCENT ?? 10
);

export const isExampleUnit = (customUrl?: string | null) =>
  !!customUrl && customUrl.startsWith(EXAMPLE_PROJECT.customUrlPrefix);

/** "ocean-views-t1-01-123" -> "T1-01" */
export const getExampleUnitCode = (customUrl?: string | null) => {
  const match = customUrl?.match(/^ocean-views-(t\d+)-(\d+)/i);
  return match ? `${match[1].toUpperCase()}-${match[2]}` : "";
};

/** Legal holder of the apartment: one series of the Wyoming series LLC. */
export const getExampleSeriesName = (customUrl?: string | null) => {
  const code = getExampleUnitCode(customUrl);
  return code ? `Contoh Residences LLC – Series ${code}` : "";
};

/** Rows not renamed yet still point at the old photo files; show the matching example photo. */
export const toLocalDemoPhoto = (url: string) => {
  const match = url.match(/\/demo\/ocean-views\/photo-0(\d)\./);
  return match ? (EXAMPLE_PROJECT.gallery[Number(match[1]) - 1] ?? url) : url;
};

/**
 * Sample legal documents (PDF, watermarked "SAMPLE", placeholders in brackets) in
 * /public/demo/contoh-residences/docs. Five are for the whole project; each apartment also has its own.
 */
const DOCS_PATH = "/demo/contoh-residences/docs";
export const EXAMPLE_PROJECT_DOCUMENTS = [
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
export const getExampleDocuments = (customUrl?: string | null) => {
  const base = siteBase();
  const docs: { title: string; url: string }[] = EXAMPLE_PROJECT_DOCUMENTS.map((d) => ({
    title: d.title,
    url: `${base}${DOCS_PATH}/${d.file}`,
  }));
  const code = getExampleUnitCode(customUrl);
  if (code) {
    docs.push({
      title: `Economic Rights – Apartment ${code}`,
      url: `${base}${DOCS_PATH}/unit-${code.toLowerCase()}-economic-rights.pdf`,
    });
  }
  return docs;
};
