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

  // optionally access and extend (rather than replace) parent metadata
  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: data.data.name,
    openGraph: {
      images: [data.data.medias?.[0]?.url || "/images/propex-og.png", ...previousImages],
    },
    twitter: {
      images: [data.data.medias?.[0]?.url || "/images/propex-og.png", ...previousImages],
    },
  };
}

export default function PropertyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
