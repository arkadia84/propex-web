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

  return {
    title: data.data.name,
    openGraph: {
      images: [data.data.medias[0].url],
    },
    twitter: {
      images: [data.data.medias[0].url],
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
  const { id } = await params;
  const data = await getDetailProperty(id);
  return <>{children}</>;
}
