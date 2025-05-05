"use client"
import React, { useState } from 'react';
import SectionAboutProperty from '@/app/_components/property-owner/listings/SectionAboutProperty';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import SectionContacts from '@/app/_components/property-owner/listings/SectionContacts';
import SectionDocuments from '@/app/_components/property-owner/listings/SectionDocuments';
import SectionPerks from '@/app/_components/property-owner/listings/SectionPerks';
import SectionListingInfo from '@/app/_components/property-owner/listings/SectionListingInfo';
import SectionReview from '@/app/_components/property-owner/listings/SectionReview';
import { DEFAULT_LNG, DEFAULT_LAT, useGlobalContext } from '@/app/_providers/GlobalContextProvider';
import { validatePropertyListing } from '@/app/_utils/validation';
import { toast } from 'react-hot-toast';
import SectionLocation from '@/app/_components/property-owner/listings/SectionLocation';
import { Steps, Step } from '@/app/_components/property-owner/listings/Steps';
import ModalSubmitListing from '@/app/_components/property-owner/listings/ModalSubmitListing';
import { IModalNotif } from '@/app/_types/modalNotif';
import { getListCountries, getListProvinces, getListCities, getListSubDistrict } from '@/app/_services/locations';
import { DataCity, DataCountry, DataProvice, DataSubDistrict } from '@/app/_types/locations';
// import { getPropertyOwnerListingById, updatePropertyOwnerListing } from '@/app/_services/property';
import ModalNotif from '@/app/_components/property-owner/listings/ModalNotif';
// import { useParams } from 'next/navigation';

const STEPS = [
  { id: 1, name: "About Property" },
  { id: 2, name: "Location" },
  { id: 3, name: "Contacts" },
  { id: 4, name: "Documents" },
  { id: 5, name: "Perks" },
  { id: 6, name: "Listing Info" },
  { id: 7, name: "Review & Submit" }
];

export default function EditListingPage() {
  // const params = useParams();
  const { state, dispatch } = useGlobalContext();
  const [activeStep, setActiveStep] = useState(0);
  const [isLoading] = useState(true);
  const [visibleModalSubmitListing, setVisibleModalSubmitListing] = useState(false);
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Property listing updated successfully",
    description: "Your property listing has been updated. You can view the changes in My Portfolio page."
  });
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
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

  // useEffect(() => {
  //   const fetchPropertyData = async () => {
  //     try {
  //       setIsLoading(true);
  //       const response = await getPropertyOwnerListingById(params.id as string);
  //       if (response) {
  //         // Transform response data to match form structure
  //         const transformedData: PropertyOwnerListingForm = {
  //           propertyName: response.name,
  //           description: response.description,
  //           propertyType: response.type === "2" ? "house" : response.type === "3" ? "apartment" : "land",
  //           leaseType: response.leaseType === "2" ? "leasehold" : "freehold",
  //           leaseDuration: response.leaseDuration,
  //           address: response.address,
  //           country: response.country,
  //           region: response.region,
  //           city: response.city,
  //           subdistrict: response.subdistrict,
  //           location: {
  //             lat: response.latitude,
  //             lng: response.longitude,
  //           },
  //           bedroom: response.bedroomCount,
  //           bathroom: response.bathroomCount,
  //           area: response.landArea,
  //           propertyManager: response.propertyManagerContact,
  //           notary: response.notaryContact,
  //           realtor: response.realtorContact,
  //           totalAmountNeeded: response.value,
  //           financingDuration: response.financingDuration,
  //           minPurchase: response.minPurchase,
  //           photos: response.photos,
  //           documents: response.documents,
  //           perks: response.perks.map((perk: any) => ({
  //             minimumToken: perk.minToken,
  //             maximumToken: perk.maxToken,
  //             description: perk.description,
  //           })),
  //         };

  //         // Save to global state and local form state
  //         dispatch({ listingForm: transformedData });
  //         setForm(transformedData);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching property:', error);
  //       toast.error('Failed to fetch property data. Please try again.');
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   fetchPropertyData();
  // }, [params.id, dispatch]);

  const steps: Step[] = STEPS.map((step, index) => ({
    ...step,
    status: index < activeStep ? "complete" : index === activeStep ? "current" : "upcoming"
  }));

  const handleNext = (updatedForm?: PropertyOwnerListingForm) => {
    const formToValidate = updatedForm || form;
    const errors = validatePropertyListing(formToValidate, activeStep);
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error.message));
      return;
    }

    dispatch({ listingForm: formToValidate });
    setActiveStep(prev => prev + 1);
  };

  const handleSubmit = async () => {
    const errors = validatePropertyListing(form);
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error.message));
      return;
    }

    dispatch({ listingForm: form });

    const responseCountry = await getListCountries();
    const countryId = responseCountry.data.find((country: DataCountry) => country.name.toLowerCase() === form.country.toLowerCase())?.id;

    const responseProvince = await getListProvinces(countryId as unknown as number);
    const provinceId = responseProvince.data.find((province: DataProvice) => province.name.toLowerCase() === form.region.toLowerCase())?.id;

    const responseCity = await getListCities(provinceId as unknown as number);
    const cityId = responseCity.data.find((city: DataCity) => city.name.toLowerCase() === form.city.toLowerCase())?.id;

    const responseSubdistrict = await getListSubDistrict(cityId as unknown as number);
    const subdistrictId = responseSubdistrict.data.find((subdistrict: DataSubDistrict) => subdistrict.name.toLowerCase() === form.subdistrict.toLowerCase())?.id;

    const formData = new FormData();
    
    // Add basic property information
    formData.append('name', form.propertyName);
    formData.append('description', form.description);
    formData.append('type', form.propertyType === "house" ? "2" : form.propertyType === "apartment" ? "3" : "1");
    formData.append('leaseType', form.leaseType === "leasehold" ? "2" : "1");
    formData.append('leaseDuration', isNaN(Number(form.leaseDuration)) ? "0" : String(form.leaseDuration));
    formData.append('address', form.address);
    formData.append('countryId', String(countryId));
    formData.append('subdistrictId', String(subdistrictId));
    formData.append('latitude', String(form.location.lat));
    formData.append('longitude', String(form.location.lng));
    formData.append('bedroomCount', String(form.bedroom));
    formData.append('bathroomCount', String(form.bathroom));
    formData.append('landArea', String(form.area));
    formData.append('propertyManagerContact', form.propertyManager);
    formData.append('notaryContact', form.notary);
    formData.append('realtorContact', form.realtor);
    formData.append('value', String(form.totalAmountNeeded));
    formData.append('financingDuration', String(form.financingDuration));
    formData.append('minPurchase', String(form.minPurchase));

    // Add documents
    form.documents.forEach((document, index) => {
      formData.append(`documents.${index}`, document);
    });

    // Add perks
    form.perks.forEach((perk, index) => {
      formData.append(`perks.${index}.minToken`, String(perk.minToken));
      formData.append(`perks.${index}.maxToken`, String(perk.maxToken));
      formData.append(`perks.${index}.description`, perk.description);
    });

    // Add photos
    form.photos.forEach((photo, index) => {
      if (photo instanceof File) {
        formData.append(`photos.${index}`, photo);
      } else if (typeof photo === 'string') {
        const byteCharacters = atob(photo.split(',')[1]);
        const byteArrays = [];
        for (let i = 0; i < byteCharacters.length; i++) {
          byteArrays.push(byteCharacters.charCodeAt(i));
        }
        const byteArray = new Uint8Array(byteArrays);
        const blob = new Blob([byteArray], { type: 'image/jpeg' });
        const file = new File([blob], `photo_${index}.jpg`, { type: 'image/jpeg' });
        formData.append(`photos.${index}`, file);
      }
    });

    try {
      // const response = await updatePropertyOwnerListing(params.id as string, formData);
      // if (response) {
      //   setVisibleModalNotif(true);
      //   setDataNotif({
      //     type: "success",
          // title: "Property listing updated successfully",
          // description: "Your property listing has been updated. You can view the changes in My Portfolio page."
      //   });
      // }
    } catch (error) {
      console.error('Error updating property:', error);
      toast.error('Failed to update property listing. Please try again.');
    }
  };

  const showModalSubmitListing = () => {
    setVisibleModalSubmitListing(true);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-t-4 border-gray-200 border-t-[#00272C]"></div>
          <p className="text-gray-600">Loading property data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-3 max-md:hidden">
          <Steps steps={steps} />
        </div>
        <div className="col-span-9 max-md:col-span-12 max-md:px-4">
          {activeStep === 0 && (
            <SectionAboutProperty
              form={form}
              setForm={setForm}
              onNext={handleNext}
              draggedPhotoIdx={null}
              setDraggedPhotoIdx={() => {}}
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
            <SectionListingInfo
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(4)}
              onNext={handleNext}
            />
          )}
          {activeStep === 6 && (
            <SectionReview
              handleSubmit={showModalSubmitListing}
              onPrev={() => setActiveStep(5)}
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
      />
      <ModalNotif
        isOpen={visibleModalNotif}
        onClose={() => setVisibleModalNotif(false)}
        form={form}
        data={dataNotif}
      />
    </div>
  );
} 