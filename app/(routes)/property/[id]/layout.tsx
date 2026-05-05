import { getDetailProperty } from "@/app/_services/property";
import { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: Promise<{ id: string }>;
};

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

  return {
    title: data.data.name,
    description: data.data.description
      ? String(data.data.description).slice(0, 160)
      : undefined,
    openGraph: {
      title: data.data.name,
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
