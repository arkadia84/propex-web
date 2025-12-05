"use client";
import React, { useState, useEffect, useRef } from "react";
import SectionAboutProperty from "@/app/_components/property-owner/listings/SectionAboutProperty";
import {
  DocumentType,
  ImperativeRef,
  PropertyOwnerListingForm,
} from "@/app/_types/property-owner-listing";
import SectionContacts from "@/app/_components/property-owner/listings/SectionContacts";
import SectionDocuments from "@/app/_components/property-owner/listings/SectionDocuments";
import SectionPerks from "@/app/_components/property-owner/listings/SectionPerks";
import SectionListingInfo from "@/app/_components/property-owner/listings/SectionListingInfo";
import SectionReview from "@/app/_components/property-owner/listings/SectionReview";
import { DEFAULT_LNG, DEFAULT_LAT, useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import {
  validatePropertyListing,
  validateAboutProperty,
  validateContacts,
  validateDocuments,
  validatePerks,
  validateListingInfo,
} from "@/app/_utils/validation";
import { toast } from "react-hot-toast";
import SectionLocation from "@/app/_components/property-owner/listings/SectionLocation";
import { Steps, Step } from "@/app/_components/property-owner/listings/Steps";
import ModalSubmitListing from "@/app/_components/property-owner/listings/ModalSubmitListing";
import { IModalNotif } from "@/app/_types/modalNotif";
import {
  getListCountries,
  getListProvinces,
  getListCities,
  getListSubDistrict,
} from "@/app/_services/locations";
import { DataCity, DataCountry, DataProvice, DataSubDistrict } from "@/app/_types/locations";
import { createPropertyOwnerListing } from "@/app/_services/property";
import ModalNotif from "@/app/_components/property-owner/listings/ModalNotif";
import { FaArrowLeft } from "react-icons/fa";
import { useRouter } from "next/navigation";
import ModalConfirmation from "@/app/_components/property-owner/listings/ModalConfirmation";
import { photoStorage } from "@/app/_utils/photoStorage";
import SectionPerformance from "@/app/_components/property-owner/listings/SectionPerformance";
import { documentStorage } from "@/app/_utils/documentStorage";

const STEPS = [
  { id: 1, name: "About Property" },
  { id: 2, name: "Location" },
  { id: 3, name: "Contacts" },
  { id: 4, name: "Documents" },
  { id: 5, name: "Perks" },
  { id: 6, name: "Performance" },
  { id: 7, name: "Listing Info" },
  { id: 8, name: "Review & Submit" },
];

export default function CreateListingPage() {
  const { state, dispatch } = useGlobalContext();
  const router = useRouter();
  const imperativeAbout = useRef<ImperativeRef>(null);
  const imperativeContacts = useRef<ImperativeRef>(null);
  const imperativeDocuments = useRef<ImperativeRef>(null);
  const imperativePerks = useRef<ImperativeRef>(null);
  const imperativePerformance = useRef<ImperativeRef>(null);
  const imperativeListingInfo = useRef<ImperativeRef>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [visibleModalSubmitListing, setVisibleModalSubmitListing] = useState(false);
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Property listing submitted for review",
    description:
      "This property will be reviewed by our team. Please check your listing status in My Portfolio page to monitor submission process.",
  });
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [form, setForm] = useState<PropertyOwnerListingForm & { documents: DocumentType[] }>({
    ...state.listingForm,
    photos: state.listingForm?.photos ?? Array(7).fill(null),
    location: {
      lat: state.listingForm?.location?.lat ?? DEFAULT_LAT,
      lng: state.listingForm?.location?.lng ?? DEFAULT_LNG,
    },
    documents: (state.listingForm?.documents as DocumentType[]) ?? [{ title: "", url: "" }],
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
    },
  });
  const [showBackConfirmation, setShowBackConfirmation] = useState(false);
  const [errorLeaseDuration, setErrorLeaseDuration] = useState("");

  const leaveConfirmedRef = useRef(false);
  const steps: Step[] = STEPS.map((step, index) => ({
    ...step,
    status: index < activeStep ? "complete" : index === activeStep ? "current" : "upcoming",
  }));

  const handleNext = (updatedForm?: PropertyOwnerListingForm) => {
    // Use the updated form if provided, otherwise use the current form
    const formToValidate = updatedForm || form;

    // Save to localStorage via dispatch
    dispatch({ listingForm: formToValidate });
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setShowBackConfirmation(true);
  };

  const handleStepClick = (targetStep: number) => {
    // Don't allow clicking forward beyond the next available step
    // if (targetStep >= activeStep + 1) {
    //   return;
    // }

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
    documentStorage.completeCleanup();
    // Clear form data from context
    dispatch({ listingForm: undefined });
    leaveConfirmedRef.current = true;
    // Navigate back
    router.back();
  };

  const handleValidateForm = () => {
    if (imperativeAbout.current) {
      imperativeAbout.current.validateForm();
    }
    if (imperativeContacts.current) {
      imperativeContacts.current.validateForm();
    }
    if (imperativeDocuments.current) {
      imperativeDocuments.current.validateForm();
    }
    if (imperativePerks.current) {
      imperativePerks.current.validateForm();
    }
    if (imperativePerformance.current) {
      imperativePerformance.current.validateForm();
    }
    if (imperativeListingInfo.current) {
      imperativeListingInfo.current.validateForm();
    }
  };

  const handleSubmit = async () => {
    handleValidateForm();
    // Validasi semua section sebelum submit
    const sectionValidators = [
      validateAboutProperty,
      () => {
        return {
          success: true,
          errors: {},
        };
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
      console.log(result, "result", i, "index");
      if (!result.success) {
        setActiveStep(i);
        // Optionally show error toast
        toast.error("Please fill in all required fields.");
        setVisibleModalSubmitListing(false);
        Object.values(result.errors)
          .filter((e): e is string => typeof e === "string")
          .forEach((error) => toast.error(error));
        return;
      }

      if (i === sectionValidators.length - 1) {
        if (form.leaseType === "leasehold") {
          if (
            form.leaseDuration === 0 ||
            form.leaseDuration === null ||
            form.leaseDuration === undefined ||
            form.leaseDuration === ""
          ) {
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
      Object.values(resultValidate.errors).forEach((error) => toast.error(error));
      return;
    }

    // Save final form to localStorage before submission
    dispatch({ listingForm: form });
    try {
      setIsLoading(true);
      const responseCountry = await getListCountries();
      const countryId = responseCountry.data.find(
        (country: DataCountry) => country.name.toLowerCase() === form.country.toLowerCase()
      )?.id;

      const responseProvince = await getListProvinces(countryId as unknown as number);
      const provinceId = responseProvince.data.find(
        (province: DataProvice) => province.name.toLowerCase() === form.region.toLowerCase()
      )?.id;

      const responseCity = await getListCities(provinceId as unknown as number);
      let cityId = responseCity.data.find(
        (city: DataCity) => city.name.toLowerCase() === form.city.toLowerCase()
      )?.id;
      if (!cityId) {
        cityId = responseCity.data.find((city: DataCity) =>
          city.name.toLowerCase().includes(form.city.toLowerCase())
        )?.id;
      }
      const responseSubdistrict = await getListSubDistrict(cityId as unknown as number);
      const subdistrictId = responseSubdistrict.data.find(
        (subdistrict: DataSubDistrict) =>
          subdistrict.name.toLowerCase() === form.subdistrict.toLowerCase()
      )?.id;

      const formData = new FormData();

      // Add basic property information
      formData.append("name", form.propertyName);
      formData.append("description", form.description);
      formData.append("type", String(form.propertyType));
      formData.append("leaseType", form.leaseType === "leasehold" ? "2" : "1");
      if (form.leaseDuration) {
        formData.append(
          "leaseDuration",
          isNaN(Number(form.leaseDuration)) ? "0" : String(form.leaseDuration)
        );
      }
      if (form.airbnbLink) {
        formData.append("airbnbListingLink", form.airbnbLink);
      }
      formData.append("address", form.address);
      formData.append("countryId", String(countryId));
      if (subdistrictId) {
        formData.append("subdistrictId", String(subdistrictId));
      }
      formData.append("latitude", String(form.location.lat));
      formData.append("longitude", String(form.location.lng));
      formData.append("bedroomCount", String(form.bedroom ? form.bedroom : 0));
      formData.append("bathroomCount", String(form.bathroom ? form.bathroom : 0));
      formData.append("landArea", String(form.area));
      formData.append("propertyManagerContact", form.propertyManager);
      formData.append("notaryContact", form.notary);
      formData.append("realtorContact", form.realtor);
      formData.append("value", String(form.totalAmountNeeded));
      formData.append("financingDuration", String(form.financingDuration));
      formData.append("minPurchase", String(1));
      formData.append("minimumRaise", String(form.minimumRaise));
      formData.append("isDraft", "false");

      // Add documents
      (form.documents as DocumentType[]).forEach((document: DocumentType, index: number) => {
        formData.append(`documents.${index}.title`, document.title);
        if (document.file) {
          formData.append(`documents.${index}.file`, document.file);
        } else {
          // Create a placeholder file for documents without files (API requirement)
          const placeholderBlob = new Blob([""], { type: "application/octet-stream" });
          const placeholderFile = new File([placeholderBlob], "placeholder.txt", {
            type: "text/plain",
          });
          formData.append(`documents.${index}.file`, placeholderFile);
        }
      });

      // Add perks
      form.perks.forEach(
        (perk: { minToken: number; maxToken: number; description: string }, index: number) => {
          if (
            (perk.maxToken === 0 || perk.maxToken === null || perk.maxToken === undefined) &&
            (perk.description === "" || perk.description === null || perk.description === undefined)
          ) {
            return;
          } else {
            formData.append(`perks.${index}.minToken`, String(perk?.minToken || 0));
            formData.append(`perks.${index}.maxToken`, String(perk?.maxToken || 0));
            formData.append(`perks.${index}.description`, perk?.description || "");
          }
        }
      );

      // Add performance
      formData.append("averageDailyRate", String(form.performance.averageDailyRate));
      formData.append("occupanceRate", String(form.performance.occupanceRate));
      formData.append("pastAPY", String(form.performance.pastAPY));
      formData.append("grossRentalIncome", String(form.performance.grossRentalIncome));
      formData.append("netOperatingIncome", String(form.performance.netOperatingIncome));
      formData.append("expensesAnnual", String(form.performance.expensesAnnual));

      // Add photos
      form.photos.forEach(
        (photo: string | File | { id: string | number; url: string } | null, index: number) => {
          if (!photo) return;
          if (photo instanceof File) {
            formData.append(`photos.${index}`, photo);
          } else if (typeof photo === "string") {
            // If photo is a base64 string from localStorage
            const base64Data = photo.split(",")[1];
            if (!base64Data) return; // skip if not valid base64
            try {
              const byteCharacters = atob(base64Data);
              const byteArrays = [];
              for (let i = 0; i < byteCharacters.length; i++) {
                byteArrays.push(byteCharacters.charCodeAt(i));
              }
              const byteArray = new Uint8Array(byteArrays);
              const blob = new Blob([byteArray], { type: "image/jpeg" });
              const file = new File([blob], `photo_${index}.jpg`, { type: "image/jpeg" });
              formData.append(`photos.${index}`, file);
            } catch (e) {
              // Optionally log or toast error, but skip this photo
              console.error("Invalid base64 photo at index", index, e);
              return;
            }
          }
        }
      );

      const response = await createPropertyOwnerListing(formData);
      if (response) {
        setVisibleModalNotif(true);
        setDataNotif({
          type: "success",
          title: "Property listing submitted for review",
          description:
            "This property will be reviewed by our team. Please check your listing status in My Portfolio page to monitor submission process.",
        });
      }
      documentStorage.completeCleanup();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error submitting property:", error);
      if (error?.response?.data?.message) {
        if (error.response.data.message.includes("body/airbnbListingLink")) {
          toast.error("Invalid URL format");
          setDataNotif({
            type: "error",
            title: "Property listing submission failed",
            description: `Invalid URL format. Please try again. If the problem persists, please contact support.`,
          });
        } else {
          toast.error(error.response.data.message);
          setDataNotif({
            type: "error",
            title: "Property listing submission failed",
            description: `${error.response.data.message}. Please try again. If the problem persists, please contact support.`,
          });
        }
      } else {
        toast.error("Failed to submit property listing. Please try again.");
        setDataNotif({
          type: "error",
          title: "Property listing submission failed",
          description: "Please try again. If the problem persists, please contact support.",
        });
      }
      setVisibleModalNotif(true);
    } finally {
      setVisibleModalSubmitListing(false);
      setIsLoading(false);
    }
  };

  const showModalSubmitListing = () => {
    setVisibleModalSubmitListing(true);
  };

  // Warn user before closing tab/browser if not on last step
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Only warn if not on the last step (review/submit)
      if (activeStep < STEPS.length - 1 && !leaveConfirmedRef.current) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      } else {
        leaveConfirmedRef.current = true;
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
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
        documents: (state.listingForm?.documents as DocumentType[]) ?? [{ title: "", url: "" }],
        perks: state.listingForm?.perks ?? [
          {
            minimumToken: 0,
            maximumToken: 0,
            description: "",
          },
        ],
      });
    };
  }, []);

  async function handleSaveAsDraft() {
    setIsLoading(true);

    try {
      // Validate minimum images requirement
      const validPhotos = form.photos.filter(photo => {
        if (!photo) return false;
        if (photo instanceof File) return true;
        if (typeof photo === 'string') {
          return (photo as string).trim() !== '';
        }
        if (typeof photo === 'object' && photo !== null && 'url' in photo) {
          return !!photo.url;
        }
        return false;
      });
      
      if (validPhotos.length < 3) {
        toast.error("Please upload at least 3 images before saving as draft.");
        setDataNotif({
          type: "error",
          title: "Insufficient images",
          description: "Please upload at least 3 images before saving as draft.",
        });
        setVisibleModalNotif(true);
        setIsLoading(false);
        return;
      }

      // Save current form state to localStorage before saving draft
      dispatch({ listingForm: form });

      const formData = new FormData();

      // Set draft flag
      formData.append("isDraft", "true");

      // Add basic property information (only if filled)
      if (form.propertyName) formData.append("name", form.propertyName);
      if (form.description) formData.append("description", form.description);
      if (form.propertyType) formData.append("type", String(form.propertyType));
      if (form.leaseType) formData.append("leaseType", form.leaseType === "leasehold" ? "2" : "1");
      if (form.leaseDuration) {
        formData.append(
          "leaseDuration",
          isNaN(Number(form.leaseDuration)) ? "0" : String(form.leaseDuration)
        );
      }
      if (form.airbnbLink) formData.append("airbnbListingLink", form.airbnbLink);
      if (form.address) formData.append("address", form.address);
      if (form.bedroom) formData.append("bedroomCount", String(form.bedroom));
      if (form.bathroom) formData.append("bathroomCount", String(form.bathroom));
      if (form.area) formData.append("landArea", String(form.area));
      if (form.propertyManager) formData.append("propertyManagerContact", form.propertyManager);
      if (form.notary) formData.append("notaryContact", form.notary);
      if (form.realtor) formData.append("realtorContact", form.realtor);
      if (form.totalAmountNeeded) formData.append("value", String(form.totalAmountNeeded));
      if (form.financingDuration)
        formData.append("financingDuration", String(form.financingDuration));
      if (form.minimumRaise) formData.append("minimumRaise", String(form.minimumRaise));

      // Add location data if available
      if (form.location?.lat && form.location?.lng) {
        formData.append("latitude", String(form.location.lat));
        formData.append("longitude", String(form.location.lng));
      }

      // Add location details if available
      if (form.country) formData.append("country", form.country);
      if (form.region) formData.append("region", form.region);
      if (form.city) formData.append("city", form.city);
      if (form.subdistrict) formData.append("subdistrict", form.subdistrict);

      // Add documents (only if they have content)
      if (form.documents && form.documents.length > 0) {
        (form.documents as DocumentType[]).forEach((document: DocumentType, index: number) => {
          if (document.title || document.file) {
            formData.append(`documents.${index}.title`, document.title || "");
            if (document.file) {
              formData.append(`documents.${index}.file`, document.file);
            } else {
              // Create a placeholder file for documents without files (API requirement)
              const placeholderBlob = new Blob([""], { type: "application/octet-stream" });
              const placeholderFile = new File([placeholderBlob], "placeholder.txt", {
                type: "text/plain",
              });
              formData.append(`documents.${index}.file`, placeholderFile);
            }
          }
        });
      }

      // Add perks (only if they have content)
      if (form.perks && form.perks.length > 0) {
        form.perks.forEach(
          (perk: { minToken: number; maxToken: number; description: string }, index: number) => {
            if (
              (perk.maxToken && perk.maxToken > 0) ||
              (perk.description && perk.description.trim() !== "")
            ) {
              formData.append(`perks.${index}.minToken`, String(perk?.minToken || 0));
              formData.append(`perks.${index}.maxToken`, String(perk?.maxToken || 0));
              formData.append(`perks.${index}.description`, perk?.description || "");
            }
          }
        );
      }

      // Add performance data (only if filled)
      if (form.performance) {
        if (form.performance.averageDailyRate)
          formData.append("averageDailyRate", String(form.performance.averageDailyRate));
        if (form.performance.occupanceRate)
          formData.append("occupanceRate", String(form.performance.occupanceRate));
        if (form.performance.pastAPY) formData.append("pastAPY", String(form.performance.pastAPY));
        if (form.performance.grossRentalIncome)
          formData.append("grossRentalIncome", String(form.performance.grossRentalIncome));
        if (form.performance.netOperatingIncome)
          formData.append("netOperatingIncome", String(form.performance.netOperatingIncome));
        if (form.performance.expensesAnnual)
          formData.append("expensesAnnual", String(form.performance.expensesAnnual));
      }

      // Add photos (only if they exist)
      if (form.photos && form.photos.length > 0) {
        form.photos.forEach(
          (photo: string | File | { id: string | number; url: string } | null, index: number) => {
            if (!photo) return;
            if (photo instanceof File) {
              formData.append(`photos.${index}`, photo);
            } else if (typeof photo === "string" && photo.trim() !== "") {
              // If photo is a base64 string from localStorage
              const base64Data = photo.split(",")[1];
              if (!base64Data) return; // skip if not valid base64
              try {
                const byteCharacters = atob(base64Data);
                const byteArrays = [];
                for (let i = 0; i < byteCharacters.length; i++) {
                  byteArrays.push(byteCharacters.charCodeAt(i));
                }
                const byteArray = new Uint8Array(byteArrays);
                const blob = new Blob([byteArray], { type: "image/jpeg" });
                const file = new File([blob], `photo_${index}.jpg`, { type: "image/jpeg" });
                formData.append(`photos.${index}`, file);
              } catch (e) {
                console.error("Invalid base64 photo at index", index, e);
                return;
              }
            }
          }
        );
      }

      const response = await createPropertyOwnerListing(formData);

      if (response) {
        toast.success("Draft saved successfully! You can continue editing later.");
        setDataNotif({
          type: "success",
          title: "Draft saved successfully",
          description:
            "Your property listing draft has been saved. You can continue editing it later from your portfolio page.",
        });
        setVisibleModalNotif(true);
      }
      documentStorage.completeCleanup();
    } catch (error: unknown) {
      console.error("Error saving draft:", error);

      const errorMessage =
        error && typeof error === "object" && "response" in error
          ? (error.response as { data?: { message?: string } })?.data?.message
          : null;

      if (errorMessage) {
        if(errorMessage.toLowerCase().includes("required property")) {
          setDataNotif({
            type: "error",
            title: "Failed to save draft",
            description: "Please fill in Property Name to save draft",
          })
        } else {
          toast.error(errorMessage);
          setDataNotif({
            type: "error",
            title: "Failed to save draft",
            description: `${errorMessage}. Please try again.`,
          });
        }
      } else {
        toast.error("Failed to save draft. Please try again.");
        setDataNotif({
          type: "error",
          title: "Failed to save draft",
          description: "Please try again. If the problem persists, please contact support.",
        });
      }
      setVisibleModalNotif(true);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 md:px-16">
      <button
        onClick={handleBack}
        className="mb-4 flex cursor-pointer items-center rounded-xl border border-[#D9DFDF] px-[15px] py-[6.5px] text-sm text-black max-md:ml-0"
      >
        <FaArrowLeft />
        <span className="ml-2.25">Back</span>
      </button>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3 max-md:hidden">
          <Steps steps={steps} onStepClick={handleStepClick} />
        </div>
        <div className="col-start-4 col-span-9 max-lg:col-start-5 max-md:col-start-1 max-md:col-span-12 max-md:px-0">
          <div style={{ display: activeStep === 0 ? "block" : "none" }}>
            <SectionAboutProperty
              form={form}
              setForm={setForm}
              isDraft={true}
              onNext={handleNext}
              draggedPhotoIdx={null}
              setDraggedPhotoIdx={() => {}}
              errorLeaseDuration={errorLeaseDuration}
              setErrorLeaseDuration={setErrorLeaseDuration}
              isLoading={isLoading}
              ref={imperativeAbout}
              handleSaveAsDraft={handleSaveAsDraft}
            />
          </div>
          <div style={{ display: activeStep === 1 ? "block" : "none", width: "100%" }}>
            <SectionLocation
              form={form}
              setForm={setForm}
              isDraft={true}
              onNext={handleNext}
              onPrev={() => setActiveStep((prev) => prev - 1)}
              isLoading={isLoading}
              handleSaveAsDraft={handleSaveAsDraft}
            />
          </div>
          <div style={{ display: activeStep === 2 ? "block" : "none" }}>
            <SectionContacts
              form={form}
              setForm={setForm}
              isDraft={true}
              onNext={handleNext}
              onPrev={() => setActiveStep((prev) => prev - 1)}
              isLoading={isLoading}
              handleSaveAsDraft={handleSaveAsDraft}
              ref={imperativeContacts}
            />
          </div>
          <div style={{ display: activeStep === 3 ? "block" : "none" }}>
            <SectionDocuments
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(2)}
              isDraft={true}
              onNext={handleNext}
              isLoading={isLoading}
              handleSaveAsDraft={handleSaveAsDraft}
              ref={imperativeDocuments}
            />
          </div>
          <div style={{ display: activeStep === 4 ? "block" : "none" }}>
            <SectionPerks
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(3)}
              isDraft={true}
              onNext={handleNext}
              handleSaveAsDraft={handleSaveAsDraft}
              isLoading={isLoading}
              ref={imperativePerks}
            />
          </div>
          <div style={{ display: activeStep === 5 ? "block" : "none" }}>
            <SectionPerformance
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(4)}
              isDraft={true}
              onNext={handleNext}
              isLoading={isLoading}
              handleSaveAsDraft={handleSaveAsDraft}
              ref={imperativePerformance}
            />
          </div>
          <div style={{ display: activeStep === 6 ? "block" : "none" }}>
            <SectionListingInfo
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(5)}
              isDraft={true}
              onNext={handleNext}
              isLoading={isLoading}
              handleSaveAsDraft={handleSaveAsDraft}
              ref={imperativeListingInfo}
            />
          </div>
          <div style={{ display: activeStep === 7 ? "block" : "none" }}>
            <SectionReview
              isDraft={true}
              handleSubmit={showModalSubmitListing}
              onPrev={() => setActiveStep(6)}
              form={form}
              handleSaveAsDraft={handleSaveAsDraft}
              isLoading={isLoading}
            />
          </div>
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
        onClose={() => {
          setVisibleModalNotif(false);
        }}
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
