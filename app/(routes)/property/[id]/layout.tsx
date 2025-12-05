import { getDetailProperty } from "@/app/_services/property";
import { Metadata, ResolvingMetadata } from "next";
import Head from "next/head";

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

export default async function PropertyLayout({ children, params }: { children: React.ReactNode, params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getDetailProperty(id);
  return (
    <>
      <Head>
        <meta property="og:image" content={data.data.medias?.[0]?.url} />
        <meta property="twitter:image" content={data.data.medias?.[0]?.url} />
      </Head>
      {children}
    </>
  );
}
