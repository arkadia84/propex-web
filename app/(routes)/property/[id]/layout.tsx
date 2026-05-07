import { getDetailProperty } from "@/app/_services/property";
import { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: Promise<{ id: string }>;
};

/**
 * Extract plain text from a Quill Delta JSON object or string.
 * Handles: Delta object, JSON string of a Delta, or plain text string.
 */
function extractPlainText(description: unknown): string | undefined {
  if (!description) return undefined;

  try {
    // If it's already a string, try parsing as JSON first
    const obj = typeof description === "string" ? JSON.parse(description) : description;

    // Quill Delta format: { ops: [{ insert: "text" }, ...] }
    if (obj && typeof obj === "object" && Array.isArray(obj.ops)) {
      return obj.ops
        .map((op: { insert?: unknown }) =>
          typeof op.insert === "string" ? op.insert : ""
        )
        .join("")
        .trim();
    }
  } catch {
    // Not JSON — treat as plain text
  }

  // Fallback: it's already a plain string
  const str = String(description).trim();
  return str || undefined;
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // read route params
  const { id } = await params;

  // fetch data
  const data = await getDetailProperty(id);

  // Resolve parent metadata to get metadataBase
  const parentMetadata = await parent;
  const metadataBase = parentMetadata.metadataBase;

  // Ensure image URL is absolute
  const imageUrl = data.data.medias[0]?.url;
  const absoluteImageUrl = imageUrl?.startsWith("http")
    ? imageUrl
    : metadataBase
      ? new URL(imageUrl || "", metadataBase).toString()
      : imageUrl;

  // Build canonical URL without query params for OG
  const canonicalUrl = metadataBase
    ? new URL(`/property/${id}`, metadataBase).toString()
    : undefined;

  // Extract plain text from Quill Delta or plain string
  const plainDescription = extractPlainText(data.data.description);
  const ogDescription = plainDescription
    ? plainDescription.slice(0, 160)
    : undefined;

  return {
    title: data.data.name,
    description: ogDescription,
    openGraph: {
      title: data.data.name,
      ...(ogDescription && { description: ogDescription }),
      ...(canonicalUrl && { url: canonicalUrl }),
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: data.data.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: data.data.name,
      ...(ogDescription && { description: ogDescription }),
      images: [
        {
          url: absoluteImageUrl,
          alt: data.data.name,
        },
      ],
    },
  };
}

export default async function PropertyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
