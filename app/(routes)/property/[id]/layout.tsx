import { getDetailProperty } from "@/app/_services/property";
import { Metadata, ResolvingMetadata } from "next";
import Head from "next/head";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

// export async function generateMetadata(
//   { params }: Props,
//   parent: ResolvingMetadata
// ): Promise<Metadata> {
//   // read route params
//   const { id } = await params;

//   // fetch data
//   const data = await getDetailProperty(id);

//   // optionally access and extend (rather than replace) parent metadata
//   const previousImages = (await parent).openGraph?.images || [];

//   return {
//     title: data.data.name,
//     openGraph: {
//       images: [data.data.medias?.[0]?.url],
//     },
//     twitter: {
//       images: [data.data.medias?.[0]?.url],
//     },
//   };
// }

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://staging-app.propex.app";

export default async function PropertyLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getDetailProperty(id);
  return (
    <>
      <Head>
        <title>{data.data.name}</title>
        <meta name="description" content={data.data.description} />
        <meta property="og:url" content={`${APP_URL}/property/${id}`} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={data.data.name} />
        <meta property="og:description" content={data.data.description} />
        <meta property="og:image" content={data.data.medias?.[0]?.url} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="propex.app" />
        <meta property="twitter:url" content={`${APP_URL}/property/${id}`} />
        <meta property="twitter:title" content={data.data.name} />
        <meta property="twitter:description" content={data.data.description} />
        <meta property="twitter:image" content={data.data.medias?.[0]?.url} />
      </Head>
      {children}
    </>
  );
}
