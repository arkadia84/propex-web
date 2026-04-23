import { getDetailProperty } from "@/app/_services/property";
import { notFound } from "next/navigation";
import PropertyDetailPage from "@/app/_components/property-detail/PropertyDetailPage";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PropertyPage({ params }: Props) {
  const { id } = await params;

  let property;
  try {
    const res = await getDetailProperty(id);
    property = res.data;
  } catch {
    notFound();
  }

  return <PropertyDetailPage property={property!} propertyId={id} />;
}
