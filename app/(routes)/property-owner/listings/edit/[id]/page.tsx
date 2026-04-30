"use client";
import React, { useEffect, useState, useRef } from "react";
import SectionAboutProperty from "@/app/_components/property-owner/listings/SectionAboutProperty";
import { THAILAND_CITIES_MAP } from "@/app/_constants/countries";
import {
  ImperativeRef,
  PerkProperty,
  PropertyOwnerListingForm,
} from "@/app/_types/property-owner-listing";
import SectionContacts from "@/app/_components/property-owner/listings/SectionContacts";
import SectionDocuments from "@/app/_components/property-owner/listings/SectionDocuments";
import SectionPerks from "@/app/_components/property-owner/listings/SectionPerks";
import SectionListingInfo from "@/app/_components/property-owner/listings/SectionListingInfo";
import SectionReview from "@/app/_components/property-owner/listings/SectionReview";
import { DEFAULT_LNG, DEFAULT_LAT, useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import {
  validateAboutProperty,
  validateContacts,
  validateDocuments,
  validatePerks,
  validateListingInfo,
  validatePerformance,
  validatePropertyListing,
} from "@/app/_utils/validation";
import { toast } from "react-hot-toast";
import SectionLocation from "@/app/_components/property-owner/listings/SectionLocation";
import { Steps, Step } from "@/app/_components/property-owner/listings/Steps";
import ModalSubmitListing from "@/app/_components/property-owner/listings/ModalSubmitListing";
import { IModalNotif } from "@/app/_types/modalNotif";
// import { getPropertyOwnerListingById, updatePropertyOwnerListing } from '@/app/_services/property';
import ModalNotif from "@/app/_components/property-owner/listings/ModalNotif";
import { getPropertyOwnerById, updatePropertyOwnerListing } from "@/app/_services/property";
import { useParams } from "next/navigation";
import { PropertyOwnerListingForm as OriginalPropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { useRouter } from "next/navigation";
import ModalConfirmation from "@/app/_components/property-owner/listings/ModalConfirmation";
import { DocumentType } from "@/app/_types/property-owner-listing";
import { photoStorage } from "@/app/_utils/photoStorage";
import SectionPerformance from "@/app/_components/property-owner/listings/SectionPerformance";
import { OfferType, LeaseType, PropertyStatus } from "@/app/_types/property";
import { documentStorage } from "@/app/_utils/documentStorage";
import { ArrowLeftIcon } from "@/app/_components/Icons";
import { leaseTypeFormValueToApi } from "@/app/_helpers";

// Helper to get comma-separated IDs
const getCommaSeparatedIds = (arr: (number | string)[]) => arr.filter(Boolean).join(",");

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

interface EditPropertyOwnerListingForm extends Omit<OriginalPropertyOwnerListingForm, "documents"> {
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
async function getLocationDetails(
  form: EditPropertyOwnerListingForm
): Promise<EditPropertyOwnerListingForm> {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${form.location.lng},${form.location.lat}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&language=id`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      const mainFeature: MapboxFeature = data.features[0];
      const city =
        data.features.find((f: MapboxFeature) => f.place_type.includes("place"))?.text || "";
      const country =
        data.features.find((f: MapboxFeature) => f.place_type.includes("country"))?.text || "";
      const subdistrict = data.features.find((f: MapboxFeature) =>
        f.place_type.includes("locality")
      )?.text;
      const region = data.features.find(
        (f: MapboxFeature) => f.place_type.includes("region") || f.place_type.includes("state")
      )?.text;
      const addressParts = [mainFeature.text, subdistrict, city, region, country].filter(Boolean);
      const address = addressParts.join(", ");
      return {
        ...form,
        address: address,
        city: city,
        country: country,
        region: region || "",
        subdistrict: subdistrict || "",
        countryId: form.countryId,
        provinceId: form.provinceId,
      };
    }
  } catch (error) {}
  return form;
}

export default function EditListingPage() {
  const params = useParams();
  const { state, dispatch } = useGlobalContext();
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSubmit, setIsLoadingSubmit] = useState(false);
  const [visibleModalSubmitListing, setVisibleModalSubmitListing] = useState(false);
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Property listing updated successfully",
    description:
      "Your property listing has been updated. You can view the changes in My Portfolio page.",
  });
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [deletedDocumentIds, setDeletedDocumentIds] = useState<(number | string)[]>([]);
  const [deletedMediaIds, setDeletedMediaIds] = useState<(number | string)[]>([]);
  const [deletedPerkIds, setDeletedPerksIds] = useState<(number | string)[]>([]);
  const [minimumRaise, setMinimumRaise] = useState(0);
  const imperativeAbout = useRef<ImperativeRef>(null);
  const imperativeContacts = useRef<ImperativeRef>(null);
  const imperativeDocuments = useRef<ImperativeRef>(null);
  const imperativePerks = useRef<ImperativeRef>(null);
  const imperativePerformance = useRef<ImperativeRef>(null);
  const imperativeListingInfo = useRef<ImperativeRef>(null);
  const [form, setForm] = useState<EditPropertyOwnerListingForm>({
    ...state.listingForm,
    offerType: state.listingForm?.offerType ?? OfferType.SALE,
    photos: state.listingForm?.photos ?? Array(7).fill(null),
    countryId: state.listingForm?.countryId ?? 0,
    provinceId: state.listingForm?.provinceId ?? Object.values(THAILAND_CITIES_MAP).find((c) => c.cityId === state.listingForm?.cityId)?.provinceId,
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
    performance: state.listingForm?.performance ?? {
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
  const [status, setStatus] = useState<PropertyStatus | null>(null);
  const [isDraft, setIsDraft] = useState(false);
  const leaveConfirmedRef = useRef(false);

  useEffect(() => {
    const fetchPropertyData = async () => {
      try {
        setIsLoading(true);
        const response = await getPropertyOwnerById(params.id as string);
        if (response && response.data) {
          const d = response.data;

          // Get city label from the appropriate map
          const getCityLabel = (countryId: number, cityId: number): string => {
            if (countryId === 215) {
              // Thailand
              const cityData = Object.values(THAILAND_CITIES_MAP).find((c) => c.cityId === cityId);
              return cityData?.label ?? "";
            }
            return "";
          };

          const provinceId = Object.values(THAILAND_CITIES_MAP).find((c) => c.cityId === d.cityId)?.provinceId;

          const transformedData: PropertyOwnerListingForm = {
            airbnbLink: d.airbnbListingLink,
            propertyName: d.name,
            description: d.description,
            propertyType: d.type,
            offerType: d.offerType ?? OfferType.SALE,
            leaseType:
              d.leaseType === LeaseType.LEASEHOLD
                ? "leasehold"
                : d.leaseType === LeaseType.YEARLY_RENT
                  ? "yearly_rent"
                  : "freehold",
            leaseDuration: String(d.leaseDuration ?? ""),
            address: d.address,
            country: d.country?.name ?? "",
            region: d.province?.name ?? "",
            city: getCityLabel(d.countryId, d.cityId), // Store the city label
            subdistrict: d.subdistrict?.name ?? "",
            countryId: d.countryId,
            provinceId: provinceId,
            cityId: d.cityId,
            subdistrictId: d.subdistrictId,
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
            photos: d.medias ? d.medias.map((m) => ({ id: m.id, url: m.url })) : [],
            documents: d.documents
              ? d.documents.map((doc) => ({
                  id: doc.id,
                  url: doc.url,
                  title: doc.title,
                }))
              : [],
            perks: d.perks
              ? d.perks.map((perk) => ({
                  id: perk.id,
                  minToken: perk.minToken,
                  maxToken: perk.maxToken,
                  description: perk.description,
                }))
              : [],
            minimumRaise: d.minimumRaise,
            performance: {
              averageDailyRate: d.averageDailyRate,
              occupanceRate: d.occupanceRate,
              pastAPY: d.pastAPY,
              grossRentalIncome: d.grossRentalIncome,
              netOperatingIncome: d.netOperatingIncome,
              expensesAnnual: d.expensesAnnual,
            },
            publishedAt: d.publishedAt,
          };

          setMinimumRaise(d.minimumRaise);

          setStatus(d.status);
          setIsDraft(d.isDraft ?? false);

          dispatch({ listingForm: transformedData });
          setForm(transformedData);
        }
      } catch (error) {
        toast.error("Failed to fetch property data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPropertyData();
  }, [params.id, dispatch]);

  const steps: Step[] = STEPS.map((step, index) => ({
    ...step,
    status: index < activeStep ? "complete" : index === activeStep ? "current" : "upcoming",
  }));

  const handleStepClick = async (targetStep: number) => {
    // Jika dari step Location (1) ke step berikutnya, ambil detail lokasi dulu
    if (activeStep === 1 && targetStep === 2) {
      const updatedForm = await getLocationDetails(form);
      dispatch({ listingForm: updatedForm });
      setForm(updatedForm);
      setActiveStep(targetStep);
      return;
    }
    dispatch({ listingForm: form });
    setActiveStep(targetStep);
  };

  const handleNext = (updatedForm?: EditPropertyOwnerListingForm) => {
    const formToValidate = updatedForm || form;

    dispatch({ listingForm: formToValidate });
    setActiveStep((prev) => prev + 1);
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
    documentStorage.completeCleanup();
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
          e.returnValue = "";
          return "";
        } else {
          for (let i = 0; i < 7; i++) {
            localStorage.removeItem(`property_photo_${i}`);
          }
          photoStorage.completeCleanup();
          dispatch({ listingForm: undefined });
        }
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [activeStep, dispatch]);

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
    // Validate required fields before submit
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
    for (let i = 0; i < sectionValidators.length; i++) {
      if (i === 1) continue;
      const result = sectionValidators[i](form);
      if (!result.success) {
        setActiveStep(i);
        toast.error("Please fill in all required fields.");
        setVisibleModalSubmitListing(false);
        Object.values(result.errors)
          .filter((e): e is string => typeof e === "string")
          .forEach((error) => toast.error(error));
        return;
      }
    }
    // Validate final form
    const resultValidate = validatePropertyListing(form);
    if (!resultValidate.success) {
      Object.values(resultValidate.errors).forEach((error) => toast.error(error));
      setVisibleModalSubmitListing(false);
      return;
    }
    // Ambil data lokasi terbaru dari Mapbox
    const updatedFormRaw = await getLocationDetails(form);
    // Pastikan semua field string
    const updatedForm = {
      ...updatedFormRaw,
      country: updatedFormRaw.country || "",
      region: updatedFormRaw.region || "",
      city: updatedFormRaw.city || "",
      subdistrict: updatedFormRaw.subdistrict || "",
      address: updatedFormRaw.address || "",
    };
    setForm(updatedForm);
    dispatch({ listingForm: updatedForm });

    try {
      setIsLoadingSubmit(true);

      // Use pre-set IDs from SectionAboutProperty's CITIES_MAP
      const countryId = updatedForm.countryId;
      const cityId = updatedForm.cityId;
      const provinceId = updatedForm.provinceId;

      const formData = new FormData();

      // Add basic property information
      formData.append("id", params.id as string);
      formData.append("name", updatedForm.propertyName);
      formData.append("description", updatedForm.description);
      formData.append("type", String(updatedForm.propertyType));
      formData.append("offerType", String(updatedForm.offerType ?? OfferType.SALE));
      formData.append("leaseType", leaseTypeFormValueToApi(updatedForm.leaseType));
      formData.append(
        "leaseDuration",
        isNaN(Number(updatedForm.leaseDuration)) ? "0" : String(updatedForm.leaseDuration)
      );
      if (updatedForm.airbnbLink) {
        formData.append("airbnbListingLink", updatedForm.airbnbLink);
      }
      formData.append("address", updatedForm.address);
      formData.append("countryId", String(countryId));
      if (cityId) {
        formData.append("cityId", String(cityId));
      }
      if (provinceId) {
        formData.append("provinceId", String(provinceId));
      }
      formData.append("latitude", String(updatedForm.location.lat));
      formData.append("longitude", String(updatedForm.location.lng));
      formData.append("bedroomCount", String(updatedForm.bedroom));
      formData.append("bathroomCount", String(updatedForm.bathroom));
      formData.append("landArea", String(updatedForm.area));
      formData.append("propertyManagerContact", updatedForm.propertyManager);
      formData.append("notaryContact", updatedForm.notary);
      formData.append("realtorContact", updatedForm.realtor);
      formData.append("value", String(updatedForm.totalAmountNeeded));
      formData.append("financingDuration", String(updatedForm.financingDuration));
      formData.append("minPurchase", String(updatedForm.minPurchase));
      formData.append("minimumRaise", String(form.minimumRaise));

      // Add documents (only if there are valid documents)
      if (updatedForm.documents && updatedForm.documents.length > 0) {
        let documentIndex = 0;
        updatedForm.documents.forEach((document: DocumentType) => {
          // Only add documents that have a title and either a file or url
          if (!document.title || (!document.file && (!document.url || document.url.trim() === ""))) {
            return;
          }

          if (document && document.id !== null && document.id !== undefined) {
            formData.append(`documents.${documentIndex}.id`, String(document.id));

            // If document has file (new upload), send file and title
            if (document.file) {
              formData.append(`documents.${documentIndex}.title`, document.title);
              formData.append(`documents.${documentIndex}.file`, document.file);
            } else if (document.url) {
              // If document has URL (existing document), send id, title, and url
              formData.append(`documents.${documentIndex}.title`, document.title);
              formData.append(`documents.${documentIndex}.url`, document.url);
            }
          } else {
            // New document - send title and file only
            formData.append(`documents.${documentIndex}.title`, document.title);
            if (document.file) {
              formData.append(`documents.${documentIndex}.file`, document.file);
            } else if (document.url) {
              formData.append(`documents.${documentIndex}.url`, document.url);
            }
          }
          documentIndex++;
        });
      }
      if (deletedDocumentIds.length > 0) {
        formData.append("deletedDocumentId", getCommaSeparatedIds(deletedDocumentIds));
      }

      // Add perks (edit/create logic)
      updatedForm.perks.forEach((perk: PerkProperty, index: number) => {
        if (
          (perk.maxToken === 0 || perk.maxToken === null || perk.maxToken === undefined) &&
          (perk.description === "" || perk.description === null || perk.description === undefined)
        ) {
          return;
        }
        if (perk && perk.id !== null && perk.id !== undefined) {
          formData.append(`perks.${index}.id`, String(perk.id));
        }
        formData.append(`perks.${index}.minToken`, String(perk.minToken));
        formData.append(`perks.${index}.maxToken`, String(perk.maxToken));
        formData.append(`perks.${index}.description`, perk.description);
      });
      if (deletedPerkIds.length > 0) {
        formData.append("deletedPerkId", getCommaSeparatedIds(deletedPerkIds));
      }

      // Add performance
      formData.append("averageDailyRate", String(form.performance.averageDailyRate));
      formData.append("occupanceRate", String(form.performance.occupanceRate));
      formData.append("pastAPY", String(form.performance.pastAPY));
      formData.append("grossRentalIncome", String(form.performance.grossRentalIncome));
      formData.append("netOperatingIncome", String(form.performance.netOperatingIncome));
      formData.append("expensesAnnual", String(form.performance.expensesAnnual));
      formData.append("isDraft", "false");

      // Add photos (only if there are valid photos)
      if (updatedForm.photos && updatedForm.photos.length > 0) {
        let photoIndex = 0;
        updatedForm.photos.forEach(
          (photo: { id?: number | string; url?: string } | string | File | null) => {
            if (!photo) return;
            if (photo instanceof File) {
              formData.append(`photos.${photoIndex}`, photo);
              photoIndex++;
            } else if (typeof photo === "string" && photo.trim() !== "") {
              if (photo.startsWith("data:image")) {
                const base64Data = photo.split(",")[1];
                if (!base64Data) return;
                try {
                  const byteCharacters = atob(base64Data);
                  const byteArrays = [];
                  for (let i = 0; i < byteCharacters.length; i++) {
                    byteArrays.push(byteCharacters.charCodeAt(i));
                  }
                  const byteArray = new Uint8Array(byteArrays);
                  const blob = new Blob([byteArray], { type: "image/jpeg" });
                  const file = new File([blob], `photo_${photoIndex}.jpg`, { type: "image/jpeg" });
                  formData.append(`photos.${photoIndex}`, file);
                  photoIndex++;
                } catch (e) {
                  return;
                }
              }
            } else if (typeof photo === "object" && photo !== null && "url" in photo && photo.url) {
              // Handle photo objects with URL (existing photos)
              formData.append(`photos.${photoIndex}.url`, photo.url);
              if (photo.id) {
                formData.append(`photos.${photoIndex}.id`, String(photo.id));
              }
              photoIndex++;
            }
          }
        );
      }
      if (deletedMediaIds.length > 0) {
        formData.append("deletedMediaId", getCommaSeparatedIds(deletedMediaIds));
      }

      const response = await updatePropertyOwnerListing(formData);
      if (response) {
        setVisibleModalNotif(true);
        setDataNotif({
          type: "success",
          title:
            status === PropertyStatus.APPROVED ||
            status === PropertyStatus.PAID ||
            status === PropertyStatus.PUBLISHED ||
            status === PropertyStatus.PENDING
              ? "Changes Success"
              : "Property listing updated successfully",
          description:
            status === PropertyStatus.APPROVED ||
            status === PropertyStatus.PAID ||
            status === PropertyStatus.PUBLISHED ||
            status === PropertyStatus.PENDING
              ? "Your changes for this property has been applied."
              : "Your property listing has been updated. You can view the changes in My Portfolio page.",
        });
      }
      documentStorage.completeCleanup();
    } catch (error: any) {
      if (error?.response?.data?.message) {
        if (error.response.data.message.includes("perks")) {
          toast.error("Perks must be between 0% and 100%");
        } else if (error.response.data.message.includes("body/airbnbListingLink")) {
          toast.error("Invalid URL format");
        } else {
          toast.error(error.response.data.message);
        }
      } else {
        toast.error("Failed to update property listing. Please try again.");
      }
      setVisibleModalNotif(true);
      setDataNotif({
        type: "error",
        title: "Failed to update property listing. Please try again.",
        description: "Please try again. If the problem persists, please contact support.",
      });
    } finally {
      setIsLoadingSubmit(false);
      setVisibleModalSubmitListing(false);
    }
  };

  const showModalSubmitListing = () => {
    setVisibleModalSubmitListing(true);
  };

  async function handleSaveAsDraft() {
    setIsLoadingSubmit(true);

    try {
      // Validate minimum images requirement
      const validPhotos = form.photos.filter((photo) => {
        if (!photo) return false;
        if (photo instanceof File) return true;
        if (typeof photo === "string") {
          return (photo as string).trim() !== "";
        }
        if (typeof photo === "object" && photo !== null && "url" in photo) {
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
        setIsLoadingSubmit(false);
        return;
      }

      // Save current form state to localStorage before saving draft
      dispatch({ listingForm: form });

      const formData = new FormData();

      // Set draft flag and property ID
      formData.append("isDraft", "true");
      formData.append("id", params.id as string);

      // Add basic property information (only if filled)
      if (form.propertyName) formData.append("name", form.propertyName);
      if (form.countryId) formData.append("countryId", String(form.countryId));
      if (form.cityId) formData.append("cityId", String(form.cityId));
      if (form.description) formData.append("description", form.description);
      if (form.propertyType) formData.append("type", String(form.propertyType));
      formData.append("offerType", String(form.offerType ?? OfferType.SALE));
      if (form.leaseType) formData.append("leaseType", leaseTypeFormValueToApi(form.leaseType));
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
        form.documents.forEach((document: DocumentType, index: number) => {
          if (document.title || document.file || document.url) {
            if (document.id) {
              formData.append(`documents.${index}.id`, String(document.id));

              // If document has file (new upload), send file and title
              if (document.file) {
                formData.append(`documents.${index}.title`, document.title || "");
                formData.append(`documents.${index}.file`, document.file);
              } else {
                // If document has URL (existing document), send id, title, and URL
                formData.append(`documents.${index}.title`, document.title || "");
                if (document.url) {
                  formData.append(`documents.${index}.url`, document.url);
                }
              }
            } else {
              // New document - send title and file only
              formData.append(`documents.${index}.title`, document.title || "");
              if (document.file) {
                formData.append(`documents.${index}.file`, document.file);
              }
            }
          }
        });
      }
      if (deletedDocumentIds.length > 0) {
        formData.append("deletedDocumentId", getCommaSeparatedIds(deletedDocumentIds));
      }

      // Add perks (only if they have content)
      if (form.perks && form.perks.length > 0) {
        form.perks.forEach((perk: PerkProperty, index: number) => {
          if (
            (perk.maxToken && perk.maxToken > 0) ||
            (perk.description && perk.description.trim() !== "")
          ) {
            if (perk.id) {
              formData.append(`perks.${index}.id`, String(perk.id));
            }
            formData.append(`perks.${index}.minToken`, String(perk.minToken || 0));
            formData.append(`perks.${index}.maxToken`, String(perk.maxToken || 0));
            formData.append(`perks.${index}.description`, perk.description || "");
          }
        });
      }
      if (deletedPerkIds.length > 0) {
        formData.append("deletedPerkId", getCommaSeparatedIds(deletedPerkIds));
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
        const photosFileTypes: string[] = [];

        form.photos.forEach(
          (photo: { id?: number | string; url?: string } | string | File | null, index: number) => {
            if (!photo) return;

            if (photo instanceof File) {
              formData.append(`photos.${index}`, photo);
              // Extract file extension from File object
              const fileExtension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
              photosFileTypes[index] = fileExtension;
            } else if (typeof photo === "string") {
              if (photo.startsWith("data:image")) {
                // Extract file type from data URL (e.g., "data:image/png;base64,...")
                const mimeMatch = photo.match(/data:image\/([^;]+)/);
                const fileType = mimeMatch ? mimeMatch[1] : "jpg";
                photosFileTypes[index] = fileType;

                const base64Data = photo.split(",")[1];
                if (!base64Data) return;
                try {
                  const byteCharacters = atob(base64Data);
                  const byteArrays = [];
                  for (let i = 0; i < byteCharacters.length; i++) {
                    byteArrays.push(byteCharacters.charCodeAt(i));
                  }
                  const byteArray = new Uint8Array(byteArrays);
                  const blob = new Blob([byteArray], { type: `image/${fileType}` });
                  const file = new File([blob], `photo_${index}.${fileType}`, {
                    type: `image/${fileType}`,
                  });
                  formData.append(`photos.${index}`, file);
                } catch (e) {
                  return;
                }
              }
            } else if (typeof photo === "object" && photo !== null && "url" in photo) {
              // For existing photos with URL, try to extract file type from URL
              const urlExtension = photo.url?.split(".").pop()?.toLowerCase();
              photosFileTypes[index] = urlExtension || "jpg";
            }
          }
        );

        // Append photosFileType as array of strings
        if (photosFileTypes.length > 0) {
          formData.append("photosFileType", JSON.stringify(photosFileTypes));
        }
      }

      if (deletedMediaIds.length > 0) {
        formData.append("deletedMediaId", getCommaSeparatedIds(deletedMediaIds));
      }

      const response = await updatePropertyOwnerListing(formData);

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
      const errorMessage =
        error && typeof error === "object" && "response" in error
          ? (error.response as { data?: { message?: string } })?.data?.message
          : null;

      if (errorMessage) {
        toast.error(errorMessage);
        setDataNotif({
          type: "error",
          title: "Failed to save draft",
          description: `${errorMessage}. Please try again.`,
        });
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
      setIsLoadingSubmit(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-t-4 border-gray-200 border-t-primary"></div>
          <p className="text-gray-600">Loading property data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:px-16">
      <button
        onClick={handleBack}
        className="mb-4 flex cursor-pointer items-center rounded-xl border border-border px-[15px] py-[6.5px] text-sm text-black max-md:ml-0"
      >
        <ArrowLeftIcon />
        <span className="ml-2.25">Back</span>
      </button>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3 max-md:hidden">
          <Steps steps={steps} onStepClick={handleStepClick} />
        </div>
        <div className="col-span-9 col-start-4 max-lg:col-start-5 max-md:col-span-12 max-md:col-start-1 max-md:px-0">
          <div style={{ display: activeStep === 0 ? "block" : "none" }}>
            <SectionAboutProperty
              ref={imperativeAbout}
              form={form}
              setForm={setForm}
              onNext={handleNext}
              draggedPhotoIdx={null}
              setDraggedPhotoIdx={() => {}}
              onRemovePhotoWithId={(id: string | number) =>
                setDeletedMediaIds((prev) => [...prev, id])
              }
              errorLeaseDuration={errorLeaseDuration}
              setErrorLeaseDuration={setErrorLeaseDuration}
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 1 ? "block" : "none" }}>
            <SectionLocation
              form={form}
              setForm={setForm}
              onNext={handleNext}
              onPrev={() => setActiveStep((prev) => prev - 1)}
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 2 ? "block" : "none" }}>
            <SectionContacts
              ref={imperativeContacts}
              form={form}
              setForm={setForm}
              onNext={handleNext}
              onPrev={() => setActiveStep((prev) => prev - 1)}
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 3 ? "block" : "none" }}>
            <SectionDocuments
              ref={imperativeDocuments}
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(2)}
              onNext={handleNext}
              onRemoveDocumentWithId={(id) => setDeletedDocumentIds((prev) => [...prev, id])}
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 4 ? "block" : "none" }}>
            <SectionPerks
              ref={imperativePerks}
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(3)}
              onNext={handleNext}
              onRemovePerkWithId={(id: string | number) =>
                setDeletedPerksIds((prev) => [...prev, id])
              }
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 5 ? "block" : "none" }}>
            <SectionPerformance
              ref={imperativePerformance}
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(4)}
              onNext={handleNext}
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 6 ? "block" : "none" }}>
            <SectionListingInfo
              ref={imperativeListingInfo}
              form={form}
              setForm={setForm}
              onPrev={() => setActiveStep(5)}
              onNext={handleNext}
              minimumRaise={minimumRaise}
              disabledProps={
                status === PropertyStatus.PUBLISHED
              }
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
            />
          </div>
          <div style={{ display: activeStep === 7 ? "block" : "none" }}>
            <SectionReview
              handleSubmit={showModalSubmitListing}
              onPrev={() => setActiveStep(6)}
              form={form}
              status={status}
              handleSaveAsDraft={handleSaveAsDraft}
              isDraft={isDraft}
              isLoading={isLoadingSubmit}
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
        isLoading={isLoadingSubmit}
        status={status}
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
        title={"Leave this page?"}
        description="If you leave this page, your unsaved changes will be lost. Are you sure you want to continue?"
      />
    </div>
  );
}
