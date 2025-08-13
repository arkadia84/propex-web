"use client"
import React, { useState, useEffect, useRef } from 'react';
import SectionAboutProperty from '@/app/_components/property-owner/listings/SectionAboutProperty';
import { DocumentType, PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import SectionContacts from '@/app/_components/property-owner/listings/SectionContacts';
import SectionDocuments from '@/app/_components/property-owner/listings/SectionDocuments';
import SectionPerks from '@/app/_components/property-owner/listings/SectionPerks';
import SectionListingInfo from '@/app/_components/property-owner/listings/SectionListingInfo';
import SectionReview from '@/app/_components/property-owner/listings/SectionReview';
import { DEFAULT_LNG, DEFAULT_LAT, useGlobalContext } from '@/app/_providers/GlobalContextProvider';
import { validatePropertyListing, validateAboutProperty, validateContacts, validateDocuments, validatePerks, validateListingInfo } from '@/app/_utils/validation';
import { toast } from 'react-hot-toast';
import SectionLocation from '@/app/_components/property-owner/listings/SectionLocation';
import { Steps, Step } from '@/app/_components/property-owner/listings/Steps';
import ModalSubmitListing from '@/app/_components/property-owner/listings/ModalSubmitListing';
import { IModalNotif } from '@/app/_types/modalNotif';
import { getListCountries, getListProvinces, getListCities, getListSubDistrict } from '@/app/_services/locations';
import { DataCity, DataCountry, DataProvice, DataSubDistrict } from '@/app/_types/locations';
import { createPropertyOwnerListing } from '@/app/_services/property';
import ModalNotif from '@/app/_components/property-owner/listings/ModalNotif';
import { FaArrowLeft } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import ModalConfirmation from '@/app/_components/property-owner/listings/ModalConfirmation';
import { photoStorage } from '@/app/_utils/photoStorage';
import SectionPerformance from '@/app/_components/property-owner/listings/SectionPerformance';

const STEPS = [
  { id: 1, name: "About Property" },
  { id: 2, name: "Location" },
  { id: 3, name: "Contacts" },
  { id: 4, name: "Documents" },
  { id: 5, name: "Perks" },
  { id: 6, name: "Performance" },
  { id: 7, name: "Listing Info" },
  { id: 8, name: "Review & Submit" }
];

export default function CreateListingPage() {
  const { state, dispatch } = useGlobalContext();
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false)
  const [visibleModalSubmitListing, setVisibleModalSubmitListing] = useState(false)
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Property listing submitted for review",
    description: "This property will be reviewed by our team. Please check your listing status in My Portfolio page to monitor submission process."
  })
  const [visibleModalNotif, setVisibleModalNotif] = useState(false)
  const [form, setForm] = useState<PropertyOwnerListingForm & { documents: DocumentType[] }>({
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
    performance: {
      averageDailyRate: 0,
      occupanceRate: 0,
      pastAPY: 0,
      grossRentalIncome: 0,
      netOperatingIncome: 0,
      expensesAnnual: 0,
    }
  });
  const [showBackConfirmation, setShowBackConfirmation] = useState(false);
  const [errorLeaseDuration, setErrorLeaseDuration] = useState("");

  const leaveConfirmedRef = useRef(false);
  const steps: Step[] = STEPS.map((step, index) => ({
    ...step,
    status: index < activeStep ? "complete" : index === activeStep ? "current" : "upcoming"
  }));

  const handleNext = (updatedForm?: PropertyOwnerListingForm) => {
    // Use the updated form if provided, otherwise use the current form
    const formToValidate = updatedForm || form;
    
    // Save to localStorage via dispatch
    dispatch({ listingForm: formToValidate });
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setShowBackConfirmation(true);
  };

  const handleStepClick = (targetStep: number) => {
    // Don't allow clicking forward beyond the next available step
    if (targetStep > activeStep + 1) {
      return;
    }

    // Save current form state to localStorage
    dispatch({ listingForm: form });
    
    // Update active step
    setActiveStep(targetStep);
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

  const handleSubmit = async () => {
    // Validasi semua section sebelum submit
    const sectionValidators = [
      validateAboutProperty,
      () => {
        return {
          success: true,
          errors: {}
        }
      },
      // validateLocation,
      validateContacts,
      validateDocuments,
      validatePerks,
      validateListingInfo,
    ];
    // Urutan step: 0:About, 1:Location, 2:Contacts, 3:Documents, 4:Perks, 5:Listing Info
    for (let i = 0; i < sectionValidators.length; i++) {
      // Location section skip for now (jika ada, tambahkan validateLocation)
      if (i === 1) continue;
      const result = sectionValidators[i](form);
      console.log(result, "result", i, "index")
      if (!result.success) {
        setActiveStep(i);
        // Optionally show error toast
        toast.error("Please fill in all required fields.");
        return;
      }

      if (i === sectionValidators.length - 1) {
        if (form.leaseType === "leasehold") {
          if (form.leaseDuration === 0 || form.leaseDuration === null || form.leaseDuration === undefined || form.leaseDuration === "") {
            toast.error("Lease duration is required.");
            setActiveStep(0);
            setErrorLeaseDuration("Lease duration is required.");
            return;
          }
        }
      }
    }
    // Jika semua valid, lanjut submit
    // setVisibleModalSubmitListing(false)
    const resultValidate = validatePropertyListing(form);
    if (!resultValidate.success) {
      Object.values(resultValidate.errors).forEach(error => toast.error(error));
      return;
    }

    // Save final form to localStorage before submission
    dispatch({ listingForm: form });
    try {
      setIsLoading(true)
      const responseCountry = await getListCountries()
      const countryId = responseCountry.data.find((country: DataCountry) => country.name.toLowerCase() === form.country.toLowerCase())?.id

      const responseProvince = await getListProvinces(countryId as unknown as number)
      const provinceId = responseProvince.data.find((province: DataProvice) => province.name.toLowerCase() === form.region.toLowerCase())?.id

      const responseCity = await getListCities(provinceId as unknown as number)
      let cityId = responseCity.data.find((city: DataCity) => city.name.toLowerCase() === form.city.toLowerCase())?.id
      if (!cityId) {
        cityId = responseCity.data.find((city: DataCity) => city.name.toLowerCase().includes(form.city.toLowerCase()))?.id
      }
      const responseSubdistrict = await getListSubDistrict(cityId as unknown as number)
      const subdistrictId = responseSubdistrict.data.find((subdistrict: DataSubDistrict) => subdistrict.name.toLowerCase() === form.subdistrict.toLowerCase())?.id

      const formData = new FormData();
      
      // Add basic property information
      formData.append('name', form.propertyName);
      formData.append('description', form.description);
      formData.append('type', String(form.propertyType));
      formData.append('leaseType', form.leaseType === "leasehold" ? "2" : "1");
      if (form.leaseDuration) {
        formData.append('leaseDuration', isNaN(Number(form.leaseDuration)) ? "0" : String(form.leaseDuration));
      }
      if (form.airbnbLink) {
        formData.append('airbnbListingLink', form.airbnbLink);
      }
      formData.append('address', form.address);
      formData.append('countryId', String(countryId));
      if (subdistrictId) {
        formData.append('subdistrictId', String(subdistrictId));
      }
      formData.append('latitude', String(form.location.lat));
      formData.append('longitude', String(form.location.lng));
      formData.append('bedroomCount', String(form.bedroom ? form.bedroom : 0));
      formData.append('bathroomCount', String(form.bathroom ? form.bathroom : 0));
      formData.append('landArea', String(form.area));
      formData.append('propertyManagerContact', form.propertyManager);
      formData.append('notaryContact', form.notary);
      formData.append('realtorContact', form.realtor);
      formData.append('value', String(form.totalAmountNeeded));
      formData.append('financingDuration', String(form.financingDuration));
      formData.append('minPurchase', String(1));
      formData.append('minimumRaise', String(form.minimumRaise));
      formData.append("isDraft", "false");

      // Add documents
      (form.documents as DocumentType[]).forEach((document: DocumentType, index: number) => {
        formData.append(`documents.${index}.url`, document.url);
        formData.append(`documents.${index}.title`, document.title);
      });

      // Add perks
      form.perks.forEach((perk: { minToken: number; maxToken: number; description: string }, index: number) => {
        if ((perk.maxToken === 0 || perk.maxToken === null || perk.maxToken === undefined) && (perk.description === "" || perk.description === null || perk.description === undefined)) {
          return;
        } else {
          formData.append(`perks.${index}.minToken`, String(perk?.minToken || 0));
          formData.append(`perks.${index}.maxToken`, String(perk?.maxToken || 0));
          formData.append(`perks.${index}.description`, perk?.description || "");
        }
      });

      // Add performance
      formData.append('averageDailyRate', String(form.performance.averageDailyRate));
      formData.append('occupanceRate', String(form.performance.occupanceRate));
      formData.append('pastAPY', String(form.performance.pastAPY));
      formData.append('grossRentalIncome', String(form.performance.grossRentalIncome));
      formData.append('netOperatingIncome', String(form.performance.netOperatingIncome));
      formData.append('expensesAnnual', String(form.performance.expensesAnnual));

      // Add photos
      form.photos.forEach((photo: string | File | null, index: number) => {
        if (!photo) return;
        if (photo instanceof File) {
          formData.append(`photos.${index}`, photo);
        } else if (typeof photo === 'string') {
          // If photo is a base64 string from localStorage
          const base64Data = photo.split(',')[1];
          if (!base64Data) return; // skip if not valid base64
          try {
            const byteCharacters = atob(base64Data);
            const byteArrays = [];
            for (let i = 0; i < byteCharacters.length; i++) {
              byteArrays.push(byteCharacters.charCodeAt(i));
            }
            const byteArray = new Uint8Array(byteArrays);
            const blob = new Blob([byteArray], { type: 'image/jpeg' });
            const file = new File([blob], `photo_${index}.jpg`, { type: 'image/jpeg' });
            formData.append(`photos.${index}`, file);
          } catch (e) {
            // Optionally log or toast error, but skip this photo
            console.error('Invalid base64 photo at index', index, e);
            return;
          }
        }
      });

    
      const response = await createPropertyOwnerListing(formData);
      if (response) {
        setVisibleModalNotif(true)
        setDataNotif({
          type: "success",
          title: "Property listing submitted for review",
          description: "This property will be reviewed by our team. Please check your listing status in My Portfolio page to monitor submission process."
        })
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error submitting property:', error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
        setDataNotif({
          type: "error",
          title: "Property listing submission failed",
          description: `${error.response.data.message}. Please try again. If the problem persists, please contact support.`
        })
      } else {
        toast.error('Failed to submit property listing. Please try again.');
        setDataNotif({
          type: "error",
          title: "Property listing submission failed",
          description: "Please try again. If the problem persists, please contact support."
        })
      }
      setVisibleModalNotif(true)
    } finally {
      setVisibleModalSubmitListing(false)
      setIsLoading(false)
    }
  };

  const showModalSubmitListing = () => {
    setVisibleModalSubmitListing(true)
  }

  // Warn user before closing tab/browser if not on last step
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Only warn if not on the last step (review/submit)
      if (activeStep < STEPS.length - 1 && !leaveConfirmedRef.current) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      } else {
        leaveConfirmedRef.current = true;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [activeStep]);

  useEffect(() => {
    return () => {
      for (let i = 0; i < 7; i++) {
        localStorage.removeItem(`property_photo_${i}`);
      }
      photoStorage.completeCleanup();
      dispatch({ listingForm: undefined });
      setForm({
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
      })
    }
  }, []);

  return (
    <div className="container mx-auto py-8 px-4 md:px-16">
      <button
        onClick={handleBack}
        className="flex items-center text-black max-md:ml-4 mb-4 border border-[#D9DFDF] text-sm rounded-xl px-[15px] py-[6.5px] cursor-pointer"
      >
        <FaArrowLeft />
        <span className="ml-2.25">Back</span>
      </button>
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-3 max-md:hidden">
          <Steps
            steps={steps}
            onStepClick={handleStepClick}
          />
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
            />
          )}
          {activeStep === 1 && (
            <SectionLocation
              form={form}
              setForm={setForm}
              onNext={handleNext}
              onPrev={() => setActiveStep(prev => prev - 1)}
            />
          )}
          {activeStep === 2 && (
            <SectionContacts
              form={form}
              setForm={setForm}
              onNext={handleNext}
              onPrev={() => setActiveStep(prev => prev - 1)}
            />
          )}
          {activeStep === 3 && (
            <SectionDocuments
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(2)}
              onNext={handleNext}
            />
          )}
          {activeStep === 4 && (
            <SectionPerks
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(3)}
              onNext={handleNext}
            />
          )}
          {activeStep === 5 && (
            <SectionPerformance
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(4)}
              onNext={handleNext}
            />
          )}
          {activeStep === 6 && (
            <SectionListingInfo
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(5)}
              onNext={handleNext}
            />
          )}
          {activeStep === 7 && (
            <SectionReview
              handleSubmit={showModalSubmitListing}
              onPrev={() => setActiveStep(6)}
              form={form}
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
        handleSubmit={handleSubmit}
        isLoading={isLoading}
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
