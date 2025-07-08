export type DocumentType = { id?: number|string, url: string, title: string };
export interface PropertyOwnerListingForm {
  propertyType: number;
  leaseType: string;
  leaseDuration: string | number;
  propertyName: string;
  description: string;
  bedroom: number;
  bathroom: number;
  area: number;
  airbnbLink: string;
  photos: (File | string | null)[];
  propertyManager: string;
  notary: string;
  realtor: string;
  documents: DocumentType[];
  perks: PerkProperty[];
  financingDuration: number;
  totalAmountNeeded: number;
  location: {
    lat: number;
    lng: number;
  };
  address: string;
  city: string;
  country: string;
  subdistrict: string;
  region: string;
  minPurchase: number;
}

export interface PerkProperty {
  id?: number|string|null;
  minToken: number;
  maxToken: number;
  description: string;
}

export interface SectionAboutPropertyProps {
  errorLeaseDuration: string;
  setErrorLeaseDuration: (errorLeaseDuration: string) => void;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  draggedPhotoIdx: number | null;
  setDraggedPhotoIdx: (idx: number | null) => void;
  onNext: () => void;
}

export interface SectionLocationProps {
  onPrev: () => void;
  onNext: () => void;
} 