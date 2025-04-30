import { PropertyOwnerListingForm } from "../_types/property-owner-listing";

interface ValidationError {
  field: string;
  message: string;
}

export const validatePropertyListing = (form: PropertyOwnerListingForm): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Title (Property Name)
  if (!form.propertyName.trim()) {
    errors.push({
      field: 'propertyName',
      message: 'Property name is required'
    });
  }

  // Description
  if (!form.description.trim()) {
    errors.push({
      field: 'description',
      message: 'Property description is required'
    });
  }

  // Property Type
  if (!form.propertyType) {
    errors.push({
      field: 'propertyType',
      message: 'Property type is required'
    });
  }

  // Location
  if (!form.location.lat || !form.location.lng) {
    errors.push({
      field: 'location',
      message: 'Property location (map pin) is required'
    });
  }

  // Lease Duration
  if (form.leaseType === 'leasehold' && !form.leaseDuration) {
    errors.push({
      field: 'leaseDuration',
      message: 'Lease duration is required for leasehold properties'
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

  // Land Area (Building Size)
  if (!form.area || form.area < 1) {
    errors.push({
      field: 'area',
      message: 'Property area is required and must be greater than 0'
    });
  }

  // Photos Validation (min 3 required)
  const validPhotos = form.photos.filter(photo => photo !== null && photo !== "");
  if (validPhotos.length < 3) {
    errors.push({
      field: 'photos',
      message: 'At least 3 photos are required (Main Photo, Photo 2, and Photo 3)'
    });
  }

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

  return errors;
}; 