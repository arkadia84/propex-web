import { PropertyOwnerListingForm } from "../_types/property-owner-listing";

interface ValidationError {
  field: string;
  message: string;
}

const validateAboutProperty = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Property Type
  if (!form.propertyType) {
    errors.push({
      field: 'propertyType',
      message: 'Property type is required'
    });
  }

  // Lease Type
  if (!form.leaseType) {
    errors.push({
      field: 'leaseType',
      message: 'Lease type is required'
    });
  }

  // Lease Duration
  if (form.leaseType === 'leasehold' && !form.leaseDuration) {
    errors.push({
      field: 'leaseDuration',
      message: 'Lease duration is required for leasehold properties'
    });
  }

  // Property Name
  if (!form.propertyName || !form.propertyName.trim()) {
    errors.push({
      field: 'propertyName',
      message: 'Property name is required'
    });
  }

  // Description
  if (!form.description || !form.description.trim()) {
    errors.push({
      field: 'description',
      message: 'Property description is required'
    });
  }

  // Bedrooms and Bathrooms
  if (!form.bedroom || form.bedroom < 1) {
    errors.push({
      field: 'bedroom',
      message: 'Number of bedrooms is required and must be at least 1'
    });
  }

  if (!form.bathroom || form.bathroom < 1) {
    errors.push({
      field: 'bathroom',
      message: 'Number of bathrooms is required and must be at least 1'
    });
  }

  // Land Area
  if (!form.area || form.area < 1) {
    errors.push({
      field: 'area',
      message: 'Property area is required and must be greater than 0'
    });
  }

  // Photos Validation (min 3 required)
  if (!form.photos || form.photos.filter(photo => photo !== null && photo !== "").length < 3) {
    errors.push({
      field: 'photos',
      message: 'At least 3 photos are required (Main Photo, Photo 2, and Photo 3)'
    });
  }

  return errors;
};

const validateLocation = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Location
  if (!form.location || !form.location.lat || !form.location.lng) {
    errors.push({
      field: 'location',
      message: 'Property location (map pin) is required'
    });
  }

  // Address
  if (!form.address || !form.address.trim()) {
    errors.push({
      field: 'address',
      message: 'Property address is required'
    });
  }

  // Country
  if (!form.country || !form.country.trim()) {
    errors.push({
      field: 'country',
      message: 'Country is required'
    });
  }

  // Region
  if (!form.region || !form.region.trim()) {
    errors.push({
      field: 'region',
      message: 'Region/Province is required'
    });
  }

  // City
  if (!form.city || !form.city.trim()) {
    errors.push({
      field: 'city',
      message: 'City is required'
    });
  }

  // Subdistrict
  if (!form.subdistrict || !form.subdistrict.trim()) {
    errors.push({
      field: 'subdistrict',
      message: 'Subdistrict is required'
    });
  }

  return errors;
};

const validateContacts = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Property Manager
  if (!form.propertyManager || !form.propertyManager.trim()) {
    errors.push({
      field: 'propertyManager',
      message: 'Property manager contact is required'
    });
  }

  // Notary
  if (!form.notary || !form.notary.trim()) {
    errors.push({
      field: 'notary',
      message: 'Notary contact is required'
    });
  }

  // // Realtor
  if (!form.realtor || !form.realtor.trim()) {
    errors.push({
      field: 'realtor',
      message: 'Realtor contact is required'
    });
  }

  return errors;
};

const validateDocuments = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Documents
  if (!form.documents || !form.documents.length || form.documents.every(doc => {
    if (!doc) return true;
    if (typeof doc === 'string') return !doc.trim();
    if (typeof doc === 'object' && 'url' in doc) return !doc.url || !doc.url.trim();
    return true;
  })) {
    errors.push({
      field: 'documents',
      message: 'At least one document is required'
    });
  }

  return errors;
};

const validatePerks = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Perks
  if (!form.perks || !form.perks.length || form.perks.every(perk => !perk || !perk.description || !perk.description.trim())) {
    errors.push({
      field: 'perks',
      message: 'At least one perk is required'
    });
  }

  return errors;
};

const validateListingInfo = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Fundraising Details
  if (!form.totalAmountNeeded || form.totalAmountNeeded <= 0) {
    errors.push({
      field: 'totalAmountNeeded',
      message: 'Total amount needed is required and must be greater than 0'
    });
  }

  if (!form.financingDuration || form.financingDuration < 1) {
    errors.push({
      field: 'financingDuration',
      message: 'Fundraising duration is required and must be at least 1 day'
    });
  }

  if (!form.minPurchase || form.minPurchase <= 0) {
    errors.push({
      field: 'minPurchase',
      message: 'Minimum purchase amount is required and must be greater than 0'
    });
  }

  return errors;
};

export const validatePropertyListing = (form: PropertyOwnerListingForm, step?: number): ValidationError[] => {
  switch (step) {
    case 0:
      return validateAboutProperty(form);
    case 1:
      return validateLocation(form);
    case 2:
      return validateContacts(form);
    case 3:
      return validateDocuments(form);
    case 4:
      return validatePerks(form);
    case 5:
      return validateListingInfo(form);
    default:
      // For final submission, validate all sections
      return [
        ...validateAboutProperty(form),
        ...validateLocation(form),
        ...validateContacts(form),
        ...validateDocuments(form),
        ...validatePerks(form),
        ...validateListingInfo(form)
      ];
  }
}; 