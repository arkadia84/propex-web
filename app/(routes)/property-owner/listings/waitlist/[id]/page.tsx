"use client";

import { PropertyWaitlist } from "@/app/_components/property-owner/waitlist/PropertyWaitlist";
import { redirect, useParams } from "next/navigation";

export default function PropertyWaitlistPage() {
  const params = useParams();
  const id = parseInt(params.id as string);

  if (isNaN(id)) {
    redirect("/not-found");
  }

  return <PropertyWaitlist propertyId={id} />;
}
