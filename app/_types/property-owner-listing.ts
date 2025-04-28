export interface PropertyOwnerListingForm {
  propertyType: string;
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
  documents: string[];
  perks: {
    minimumToken: number;
    maximumToken: number;
    description: string;
  }[];
  financingDuration: number;
  totalAmountNeeded: number;
  location: {
    lat: number;
    lng: number;
  };
}

export interface SectionAboutPropertyProps {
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