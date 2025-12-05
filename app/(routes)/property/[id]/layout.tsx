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

  return {
    title: data.data.name,
    openGraph: {
      images: [
        {
          url: absoluteImageUrl,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: [
        {
          url: absoluteImageUrl,
        },
      ],
    },
  };
}

export default async function PropertyLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  return <>{children}</>;
}
