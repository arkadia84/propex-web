"use client"
import React, { useEffect, useState, useRef } from 'react';
import SectionAboutProperty from '@/app/_components/property-owner/listings/SectionAboutProperty';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import SectionContacts from '@/app/_components/property-owner/listings/SectionContacts';
import SectionDocuments from '@/app/_components/property-owner/listings/SectionDocuments';
import SectionPerks from '@/app/_components/property-owner/listings/SectionPerks';
import SectionListingInfo from '@/app/_components/property-owner/listings/SectionListingInfo';
import SectionReview from '@/app/_components/property-owner/listings/SectionReview';
import { DEFAULT_LNG, DEFAULT_LAT, useGlobalContext } from '@/app/_providers/GlobalContextProvider';
import { toast } from 'react-hot-toast';
import SectionLocation from '@/app/_components/property-owner/listings/SectionLocation';
import { Steps, Step } from '@/app/_components/property-owner/listings/Steps';
import ModalSubmitListing from '@/app/_components/property-owner/listings/ModalSubmitListing';
import { IModalNotif } from '@/app/_types/modalNotif';
// import { getPropertyOwnerListingById, updatePropertyOwnerListing } from '@/app/_services/property';
import ModalNotif from '@/app/_components/property-owner/listings/ModalNotif';
import { getPropertyOwnerById } from '@/app/_services/property';
import { useParams } from 'next/navigation';
import { PropertyOwnerListingForm as OriginalPropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import { FaArrowLeft } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import ModalConfirmation from '@/app/_components/property-owner/listings/ModalConfirmation';
import { DocumentType } from '@/app/_types/property-owner-listing';
import { photoStorage } from '@/app/_utils/photoStorage';

const STEPS = [
  { id: 1, name: "About Property" },
  { id: 2, name: "Location" },
  { id: 3, name: "Contacts" },
  { id: 4, name: "Documents" },
  { id: 5, name: "Perks" },
  { id: 6, name: "Listing Info" },
  { id: 7, name: "Review & Submit" }
];

interface EditPropertyOwnerListingForm extends Omit<OriginalPropertyOwnerListingForm, 'documents'> {
  documents: DocumentType[];
}

interface MapboxFeature {
  place_type: string[];
  text: string;
  place_name: string;
  center: number[];
  id?: string;
  context?: {
    text: string;
    id: string;
  }[];
}

// Tambahkan helper reverse geocoding
async function getLocationDetails(form: EditPropertyOwnerListingForm): Promise<EditPropertyOwnerListingForm> {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${form.location.lng},${form.location.lat}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&language=id`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      const mainFeature: MapboxFeature = data.features[0];
      const city = data.features.find((f: MapboxFeature) => f.place_type.includes('place'))?.text || '';
      const country = data.features.find((f: MapboxFeature) => f.place_type.includes('country'))?.text || '';
      const subdistrict = data.features.find((f: MapboxFeature) => f.place_type.includes('locality'))?.text;
      const region = data.features.find((f: MapboxFeature) => f.place_type.includes('region') || f.place_type.includes('state'))?.text;
      const addressParts = [
        mainFeature.text,
        subdistrict,
        city,
        region,
        country,
      ].filter(Boolean);
      const address = addressParts.join(', ');
      return {
        ...form,
        address: address,
        city: city,
        country: country,
        region: region || '',
        subdistrict: subdistrict || ''
      };
    }
  } catch (error) {
    console.error('Error fetching location details:', error);
  }
  return form;
}

export default function EditListingPage() {
  const params = useParams();
  const { state, dispatch } = useGlobalContext();
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSubmit] = useState(false);
  const [visibleModalSubmitListing, setVisibleModalSubmitListing] = useState(false);
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Property listing updated successfully",
    description: "Your property listing has been updated. You can view the changes in My Portfolio page."
  });
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [form, setForm] = useState<EditPropertyOwnerListingForm>({
    ...state.listingForm,
    photos: state.listingForm?.photos ?? Array(7).fill(null),
    location: {
      lat: state.listingForm?.location?.lat ?? DEFAULT_LAT,
      lng: state.listingForm?.location?.lng ?? DEFAULT_LNG,
    },
    documents: (state.listingForm?.documents as DocumentType[]) ?? [""],
    perks: state.listingForm?.perks ?? [
      {
        minimumToken: 0,
        maximumToken: 0,
        description: "",
      },
    ],
  });
  const [showBackConfirmation, setShowBackConfirmation] = useState(false);
  const [errorLeaseDuration, setErrorLeaseDuration] = useState("");
  const leaveConfirmedRef = useRef(false);

  useEffect(() => {
    const fetchPropertyData = async () => {
      try {
        setIsLoading(true);
        const response = await getPropertyOwnerById(params.id as string);
        if (response && response.data) {
          const d = response.data;
          const transformedData: PropertyOwnerListingForm = {
            airbnbLink: d.airbnbListingLink,
            propertyName: d.name,
            description: d.description,
            propertyType: d.type,
            leaseType: d.leaseType === 2 ? "leasehold" : "freehold",
            leaseDuration: String(d.leaseDuration ?? ""),
            address: d.address,
            country: d.countryId ? String(d.countryId) : "",
            region: d.provinceId ? String(d.provinceId) : "",
            city: d.cityId ? String(d.cityId) : "",
            subdistrict: d.subdistrictId ? String(d.subdistrictId) : "",
            location: {
              lat: d.latitude ?? 0,
              lng: d.longitude ?? 0,
            },
            bedroom: d.bedroomCount,
            bathroom: d.bathroomCount,
            area: d.landArea,
            propertyManager: d.propertyManagerContact,
            notary: d.notaryContact,
            realtor: d.realtorContact,
            totalAmountNeeded: d.value,
            financingDuration: d.financingDuration,
            minPurchase: d.minPurchase,
            photos: d.medias ? d.medias.map((m) => m.url) : [],
            documents: d.documents ? d.documents.map((doc) => ({ id: doc.id, url: doc.url, title: doc.title })) : [],
            perks: d.perks
              ? d.perks.map((perk) => ({
                  id: perk.id,
                  minToken: perk.minToken,
                  maxToken: perk.maxToken,
                  description: perk.description,
                }))
              : [],
          };

          dispatch({ listingForm: transformedData });
          setForm(transformedData);
        }

        const updatedFormRaw = await getLocationDetails(form);
        // Pastikan semua field string
        const updatedForm = {
          ...updatedFormRaw,
          country: updatedFormRaw.country || '',
          region: updatedFormRaw.region || '',
          city: updatedFormRaw.city || '',
          subdistrict: updatedFormRaw.subdistrict || '',
          address: updatedFormRaw.address || '',
        };
        setForm(updatedForm);
        dispatch({ listingForm: updatedForm });
      } catch (error) {
        console.error('Error fetching property:', error);
        toast.error('Failed to fetch property data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPropertyData();
  }, [params.id, dispatch]);

  const steps: Step[] = STEPS.map((step, index) => ({
    ...step,
    status: index < activeStep ? "complete" : index === activeStep ? "current" : "upcoming"
  }));

  const handleStepClick = async (targetStep: number) => {
    setActiveStep(targetStep);
  };

  const handleNext = (updatedForm?: EditPropertyOwnerListingForm) => {
    if (updatedForm) {console.log("next")}
    console.log("next")
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setShowBackConfirmation(true);
  };

  const handleConfirmBack = () => {
    // Clear localStorage
    for (let i = 0; i < 7; i++) {
      localStorage.removeItem(`property_photo_${i}`);
    }
    // Clear photos using the new utility
    photoStorage.completeCleanup();
    // Clear form data from context
    dispatch({ listingForm: undefined });
    leaveConfirmedRef.current = true;
    // Navigate back
    router.back();
  };

  // Warn user before closing tab/browser if not on last step
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (activeStep < STEPS.length - 1) {
        if (!leaveConfirmedRef.current) {
          e.preventDefault();
          e.returnValue = '';
          return '';
        } else {
          for (let i = 0; i < 7; i++) {
            localStorage.removeItem(`property_photo_${i}`);
          }
          photoStorage.completeCleanup();
          dispatch({ listingForm: undefined });
        }
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [activeStep, dispatch]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center flex flex-col items-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-t-4 border-gray-200 border-t-[#00272C]"></div>
          <p className="text-gray-600">Loading property data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-6">
      <button
        onClick={handleBack}
        className="flex items-center text-black mb-4 border border-[#D9DFDF] text-sm rounded-xl px-[15px] py-[6.5px] cursor-pointer"
      >
        <FaArrowLeft />
        <span className="ml-2.25">Back</span>
      </button>
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-3 max-md:hidden">
          <Steps steps={steps} onStepClick={handleStepClick} />
        </div>
        <div className="col-span-9 max-md:col-span-12 max-md:px-4">
          {activeStep === 0 && (
            <SectionAboutProperty
              form={form}
              setForm={setForm}
              onNext={handleNext}
              draggedPhotoIdx={null}
              setDraggedPhotoIdx={() => {}}
              errorLeaseDuration={errorLeaseDuration}
              setErrorLeaseDuration={setErrorLeaseDuration}
              disabledProps={true}
            />
          )}
          {activeStep === 1 && (
            <SectionLocation
              form={form}
              setForm={setForm}
              onNext={handleNext}
              onPrev={() => setActiveStep(prev => prev - 1)}
              disabledProps={true}
            />
          )}
          {activeStep === 2 && (
            <SectionContacts
              form={form}
              setForm={setForm}
              onNext={handleNext}
              onPrev={() => setActiveStep(prev => prev - 1)}
              disabledProps={true}
            />
          )}
          {activeStep === 3 && (
            <SectionDocuments
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(2)}
              onNext={handleNext}
              onRemoveDocumentWithId={() => {}}
              disabledProps={true}
            />
          )}
          {activeStep === 4 && (
            <SectionPerks
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(3)}
              onNext={handleNext}
              disabledProps={true}
            />
          )}
          {activeStep === 5 && (
            <SectionListingInfo
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(4)}
              onNext={handleNext}
              disabledProps={true}
            />
          )}
          {activeStep === 6 && (
            <SectionReview
              handleSubmit={() => {
                console.log("handleSubmit")
              }}
              onPrev={() => setActiveStep(5)}
              form={form}
              disabledProps={true}
            />
          )}
        </div>
      </div>
      <ModalSubmitListing
        visible={visibleModalSubmitListing}
        setVisible={setVisibleModalSubmitListing}
        form={form}
        setDataNotif={setDataNotif}
        setVisibleModalNotif={setVisibleModalNotif}
        handleSubmit={() => {
          console.log("handleSubmit")
        }}
        isLoading={isLoadingSubmit}
      />
      <ModalNotif
        isOpen={visibleModalNotif}
        onClose={() => setVisibleModalNotif(false)}
        form={form}
        data={dataNotif}
      />
      <ModalConfirmation
        isOpen={showBackConfirmation}
        onClose={() => setShowBackConfirmation(false)}
        onConfirm={handleConfirmBack}
        title="Leave this page?"
        description="If you leave this page, your unsaved changes will be lost. Are you sure you want to continue?"
      />
    </div>
  );
} 