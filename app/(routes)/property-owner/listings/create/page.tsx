"use client";
import React, { useState } from "react";
import SectionAboutProperty from "@/app/_components/property-owner/listings/SectionAboutProperty";
import dynamic from "next/dynamic";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import SectionContacts from "@/app/_components/property-owner/listings/SectionContacts";
import SectionDocuments from "@/app/_components/property-owner/listings/SectionDocuments";
import SectionPerks from "@/app/_components/property-owner/listings/SectionPerks";
import SectionListingInfo from "@/app/_components/property-owner/listings/SectionListingInfo";
import SectionReview from "@/app/_components/property-owner/listings/SectionReview";
import { DEFAULT_LAT, DEFAULT_LNG, useGlobalContext } from "@/app/_providers/GlobalContextProvider";

const SectionLocation = dynamic(
  () => import("@/app/_components/property-owner/listings/SectionLocation"),
  { ssr: false }
);

const steps = [
  "About Property",
  "Location",
  "Contacts",
  "Documents",
  "Perks",
  "Listing Info",
  "Review & Submit",
];

export default function CreateListingPage() {
  const { state, dispatch } = useGlobalContext();

  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState<PropertyOwnerListingForm>({
    ...state.listingForm,
    photos: state.listingForm?.photos ?? Array(7).fill(null),
    location: {
      lat: state.listingForm?.location?.lat ?? DEFAULT_LAT,
      lng: state.listingForm?.location?.lng ?? DEFAULT_LNG,
    },
    documents: state.listingForm?.documents ?? [""],
    perks: state.listingForm?.perks ?? [
      {
        minimumToken: 0,
        maximumToken: 0,
        description: "",
      },
    ],
  });
  const [draggedPhotoIdx, setDraggedPhotoIdx] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="mx-auto flex max-w-[1120px] gap-8">
        {/* Stepper */}
        <div className="w-1/4">
          <ul className="space-y-4">
            {steps.map((step, idx) => (
              <li
                key={step}
                className={`flex items-center gap-2 ${activeStep === idx ? "font-bold text-[#00272C]" : "text-gray-400"}`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border ${activeStep === idx ? "bg-[#00272C] text-white" : "border-gray-300"}`}
                >
                  {idx + 1}
                </span>
                {step}
              </li>
            ))}
          </ul>
        </div>
        {/* Form */}
        <div className="box-shadow-section-create-listing w-3/4 rounded-xl p-4">
          {activeStep === 0 && (
            <SectionAboutProperty
              form={form}
              setForm={setForm}
              draggedPhotoIdx={draggedPhotoIdx}
              setDraggedPhotoIdx={setDraggedPhotoIdx}
              onNext={() => {
                setActiveStep(1);
                dispatch({
                  listingForm: {
                    ...state.listingForm,
                    propertyType: form.propertyType,
                    propertyName: form.propertyName,
                    description: form.description,
                    bedroom: form.bedroom,
                    bathroom: form.bathroom,
                    area: form.area,
                    airbnbLink: form.airbnbLink,
                    leaseType: form.leaseType,
                    leaseDuration: form.leaseDuration,
                    photos: form.photos,
                  },
                });
              }}
            />
          )}
          {activeStep === 1 && (
            <SectionLocation
              onPrev={() => setActiveStep(0)}
              onNext={() => {
                setActiveStep(2);
                dispatch({
                  listingForm: {
                    ...state.listingForm,
                    location: form.location,
                  },
                });
              }}
              form={form}
              setForm={setForm}
            />
          )}
          {activeStep === 2 && (
            <SectionContacts
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(1)}
              onNext={() => {
                setActiveStep(3);
                dispatch({
                  listingForm: {
                    ...state.listingForm,
                    propertyManager: form.propertyManager,
                    notary: form.notary,
                    realtor: form.realtor,
                  },
                });
              }}
            />
          )}
          {activeStep === 3 && (
            <SectionDocuments
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(2)}
              onNext={() => {
                setActiveStep(4);
                dispatch({
                  listingForm: {
                    ...state.listingForm,
                    documents: form.documents,
                  },
                });
              }}
            />
          )}
          {activeStep === 4 && (
            <SectionPerks
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(3)}
              onNext={() => {
                setActiveStep(5);
                dispatch({
                  listingForm: {
                    ...state.listingForm,
                    perks: form.perks,
                  },
                });
              }}
            />
          )}
          {activeStep === 5 && (
            <SectionListingInfo
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(4)}
              onNext={() => {
                setActiveStep(6);
                dispatch({
                  listingForm: {
                    ...state.listingForm,
                    totalAmountNeeded: form.totalAmountNeeded,
                    financingDuration: form.financingDuration,
                  },
                });
              }}
            />
          )}
          {activeStep === 6 && <SectionReview />}
        </div>
      </div>
    </div>
  );
}
