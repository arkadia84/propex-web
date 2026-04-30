import React from "react";
import { OfferType } from "./property";

export type DocumentType = { id?: number | string; file?: File; url?: string; title: string };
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
  photos: (File | { id: number | string; url: string } | null)[];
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
  countryId: number;
  provinceId?: number;
  cityId: number;
  subdistrictId?: number;
  minPurchase: number;
  minimumRaise: number;
  performance: PropertyPerformance;
  publishedAt?: string;
  isDraft?: boolean;
  offerType: OfferType;
}

export interface PerkProperty {
  id?: number | string | null;
  minToken: number;
  maxToken: number;
  description: string;
}

export interface PropertyPerformance {
  averageDailyRate: number;
  occupanceRate: number;
  pastAPY: number;
  grossRentalIncome: number;
  netOperatingIncome: number;
  expensesAnnual: number;
}

export interface SectionAboutPropertyProps {
  ref: React.RefObject<ImperativeRef | null>;
  onRemovePhotoWithId?: (id: number | string) => void;
  errorLeaseDuration: string;
  setErrorLeaseDuration: (errorLeaseDuration: string) => void;
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  draggedPhotoIdx: number | null;
  setDraggedPhotoIdx: (idx: number | null) => void;
  onNext: () => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
}

export interface SectionLocationProps {
  onPrev: () => void;
  onNext: () => void;
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
}

export interface SectionContactsProps {
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
}

export interface SectionDocumentsProps {
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  onRemoveDocumentWithId?: (id: number | string) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
}

export interface SectionPerksProps {
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  onPrev: () => void;
  onNext: () => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
}

export interface SectionListingInfoProps {
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
}

export interface SectionPerformanceProps {
  form: PropertyOwnerListingForm;
  setForm: React.Dispatch<React.SetStateAction<PropertyOwnerListingForm>>;
  onPrev: () => void;
  onNext: () => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
}

export interface SectionReviewProps {
  handleSubmit: () => void;
  onPrev: () => void;
  form: PropertyOwnerListingForm;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
}

export interface ImperativeRef {
  validateForm: () => boolean | null;
}
