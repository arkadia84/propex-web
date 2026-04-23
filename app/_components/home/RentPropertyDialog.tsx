"use client";

import { BathIcon, BedIcon, WhatsappIcon } from "@/app/_components/Icons";
import { Button } from "@/app/_components/ui/NewButton";
import { CloseIcon } from "@/app/_components/Icons";
import { Dialog, DialogContent } from "@/app/_components/ui/Dialog";
import Image from "next/image";

interface RentPropertyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property: {
    image?: string;
    name: string;
    address: string;
    bedroomCount?: number;
    bathroomCount?: number;
    url: string;
  };
}

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "62881037958692";

export default function RentPropertyDialog({
  open,
  onOpenChange,
  property,
}: RentPropertyDialogProps) {
  const handleContactWhatsapp = () => {
    const message = `Hello, I'd like to rent ${property.name} in this link ${property.url}`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[120] w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-white p-0 shadow-lg sm:!max-w-[554px]">
        <div className="border-border flex items-center justify-between border-b p-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="cursor-pointer"
            aria-label="Close dialog"
          >
            <CloseIcon className="size-4" />
          </button>
          <h2 className="text-base font-openSans font-semibold text-center">Rent Property</h2>
          <div className="w-8" />
        </div>
        <div className="px-5 pb-4">
          <div className="mb-4 overflow-hidden rounded-xl border border-[#F2F2F280] bg-white shadow-md">
            <div className="relative h-[190px] w-full">
              <Image
                src={property.image || "/images/no-image.png"}
                alt={property.name || "Property image"}
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-3 p-4">
              <div>
                <h3 className="text-foreground text-base font-semibold">{property.name}</h3>
                <p className="text-secondary mt-1 text-sm">{property.address}</p>
              </div>

              <div className="text-secondary flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <BedIcon className="size-4" />
                  <span>{property.bedroomCount ?? 0} Bedrooms</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BathIcon className="size-4" />
                  <span>{property.bathroomCount ?? 0} Bathrooms</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <p className="text-foreground text-sm leading-relaxed">
              By proceeding, you will be redirected to WhatsApp Web to contact the agent directly
              regarding this property.
            </p>
          </div>
          

          <div className="box-shadow-footer-modal-buy-token mt-2">
            <Button
              type="button"
              onClick={handleContactWhatsapp}
              className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-white hover:bg-primary/90"
            >
              <WhatsappIcon className="mr-2 size-4" />
              Contact via WhatsApp
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
