// import { PropertyOwnerListingForm } from "../_types/property-owner-listing";
import { z } from 'zod';

// interface ValidationError {
//   field: string;
//   message: string;
// }

// const validateAboutProperty = (form: PropertyOwnerListingForm): ValidationError[] => {
//   const errors: ValidationError[] = [];

//   // Property Type
//   if (!form.propertyType) {
//     errors.push({
//       field: 'propertyType',
//       message: 'Property type is required'
//     });
//   }

//   // Lease Type
//   if (!form.leaseType) {
//     errors.push({
//       field: 'leaseType',
//       message: 'Lease type is required'
//     });
//   }

//   // Lease Duration
//   if (form.leaseType === 'leasehold' && !form.leaseDuration) {
//     errors.push({
//       field: 'leaseDuration',
//       message: 'Lease duration is required for leasehold properties'
//     });
//   }

//   // Property Name
//   if (!form.propertyName || !form.propertyName.trim()) {
//     errors.push({
//       field: 'propertyName',
//       message: 'Property name is required'
//     });
//   }

//   // Description
//   if (!form.description || !form.description.trim()) {
//     errors.push({
//       field: 'description',
//       message: 'Property description is required'
//     });
//   }

//   // Bedrooms and Bathrooms
//   if (!form.bedroom || form.bedroom < 1) {
//     errors.push({
//       field: 'bedroom',
//       message: 'Number of bedrooms is required and must be at least 1'
//     });
//   }

//   if (!form.bathroom || form.bathroom < 1) {
//     errors.push({
//       field: 'bathroom',
//       message: 'Number of bathrooms is required and must be at least 1'
//     });
//   }

//   // Land Area
//   if (!form.area || form.area < 1) {
//     errors.push({
//       field: 'area',
//       message: 'Property area is required and must be greater than 0'
//     });
//   }

//   // Photos Validation (min 3 required)
//   if (!form.photos || form.photos.filter(photo => photo !== null && photo !== "").length < 3) {
//     errors.push({
//       field: 'photos',
//       message: 'At least 3 photos are required (Main Photo, Photo 2, and Photo 3)'
//     });
//   }

//   return errors;
// };

// const validateLocation = (form: PropertyOwnerListingForm): ValidationError[] => {
//   const errors: ValidationError[] = [];

//   // Location
//   if (!form.location || !form.location.lat || !form.location.lng) {
//     errors.push({
//       field: 'location',
//       message: 'Property location (map pin) is required'
//     });
//   }

//   // Address
//   if (!form.address || !form.address.trim()) {
//     errors.push({
//       field: 'address',
//       message: 'Property address is required'
//     });
//   }

//   // Country
//   if (!form.country || !form.country.trim()) {
//     errors.push({
//       field: 'country',
//       message: 'Country is required'
//     });
//   }

//   // Region
//   if (!form.region || !form.region.trim()) {
//     errors.push({
//       field: 'region',
//       message: 'Region/Province is required'
//     });
//   }

//   // City
//   if (!form.city || !form.city.trim()) {
//     errors.push({
//       field: 'city',
//       message: 'City is required'
//     });
//   }

//   // Subdistrict
//   if (!form.subdistrict || !form.subdistrict.trim()) {
//     errors.push({
//       field: 'subdistrict',
//       message: 'Subdistrict is required'
//     });
//   }

//   return errors;
// };

// const validateContacts = (form: PropertyOwnerListingForm): ValidationError[] => {
//   const errors: ValidationError[] = [];

//   // Property Manager
//   if (!form.propertyManager || !form.propertyManager.trim()) {
//     errors.push({
//       field: 'propertyManager',
//       message: 'Property manager contact is required'
//     });
//   }

//   // Notary
//   if (!form.notary || !form.notary.trim()) {
//     errors.push({
//       field: 'notary',
//       message: 'Notary contact is required'
//     });
//   }

//   // // Realtor
//   if (!form.realtor || !form.realtor.trim()) {
//     errors.push({
//       field: 'realtor',
//       message: 'Realtor contact is required'
//     });
//   }

//   return errors;
// };

// const validateDocuments = (form: PropertyOwnerListingForm): ValidationError[] => {
//   const errors: ValidationError[] = [];

//   // Documents
//   if (!form.documents || !form.documents.length || form.documents.every(doc => {
//     if (!doc) return true;
//     if (typeof doc === 'string') return !doc.trim();
//     if (typeof doc === 'object' && 'url' in doc) return !doc.url || !doc.url.trim();
//     return true;
//   })) {
//     errors.push({
//       field: 'documents',
//       message: 'At least one document is required'
//     });
//   }

//   return errors;
// };

// const validatePerks = (form: PropertyOwnerListingForm): ValidationError[] => {
//   const errors: ValidationError[] = [];

//   // Perks
//   if (!form.perks || !form.perks.length || form.perks.every(perk => !perk || !perk.description || !perk.description.trim())) {
//     errors.push({
//       field: 'perks',
//       message: 'At least one perk is required'
//     });
//   }

//   return errors;
// };

// const validateListingInfo = (form: PropertyOwnerListingForm): ValidationError[] => {
//   const errors: ValidationError[] = [];

//   // Fundraising Details
//   if (!form.totalAmountNeeded || form.totalAmountNeeded <= 0) {
//     errors.push({
//       field: 'totalAmountNeeded',
//       message: 'Total amount needed is required and must be greater than 0'
//     });
//   }

//   if (!form.financingDuration || form.financingDuration < 1) {
//     errors.push({
//       field: 'financingDuration',
//       message: 'Fundraising duration is required and must be at least 1 day'
//     });
//   }

//   if (!form.minPurchase || form.minPurchase <= 0) {
//     errors.push({
//       field: 'minPurchase',
//       message: 'Minimum purchase amount is required and must be greater than 0'
//     });
//   }

//   return errors;
// };

export const aboutPropertySchema = z.object({
  propertyType: z.number().min(1, 'Property Type is required'),
  leaseType: z.string().min(1, 'Lease Type is required'),
  leaseDuration: z.string().refine((val) => {
    if (val === 'leasehold') return val.length > 0;
    return true;
  }, 'Lease Duration is required for leasehold properties'),
  propertyName: z.string().min(1, 'Property Name is required'),
  description: z.string().min(1, 'Description is required'),
  bedroom: z.number().min(1, 'Bedrooms is required'),
  bathroom: z.number().min(1, 'Bathrooms is required'),
  area: z.number().min(1, 'Property Area is required'),
  photos: z.array(z.any()).refine((photos) => {
    return photos.slice(0, 3).every(photo => photo !== null && photo !== '');
  }, 'Main Photo, Photo 2 and Photo 3 are required'),
});

export const contactsSchema = z.object({
  propertyManager: z.string().min(1, 'Property Manager is required'),
  notary: z.string().min(1, 'Notary is required'),
  realtor: z.string().min(1, 'Realtor is required'),
});

export const documentsSchema = z.object({
  documents: z.array(
    z.object({
      url: z.string().min(1, 'Document link is required'),
      title: z.string().min(1, 'Document title is required'),
    })
  ).min(1, 'At least one document is required'),
});

// export const perksSchema = z.object({
//   perks: z.array(
//     z.object({
//       minToken: z.number().min(1, 'Minimum token is required'),
//       maxToken: z.number().min(1, 'Maximum token is required'),
//       description: z.string().min(1, 'Description is required'),
//     }).superRefine((perk, ctx) => {
//       if (perk.maxToken < perk.minToken) {
//         ctx.addIssue({
//           code: z.ZodIssueCode.custom,
//           message: 'Maximum token must be greater than or equal to minimum token',
//           path: ['maxToken'],
//         });
//       }
//     })
//   ).min(1, 'At least one perk is required'),
// });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const validateAboutProperty = (form: any) => {
  try {
    aboutPropertySchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path) {
          if (err.message === "Required") {
            errors[err.path[0]] = `${err.path[0]} is required`;
          } else {
            errors[err.path[0]] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const validateContacts = (form: any) => {
  try {
    contactsSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path) {
          if (err.message === "Required") {
            errors[err.path[0]] = `${err.path[0]} is required`;
          } else {
            errors[err.path[0]] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const validateDocuments = (form: any) => {
  try {
    documentsSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path) {
          if (err.message === "Required") {
            errors[err.path[0]] = `${err.path[0]} is required`;
          } else {
            errors[err.path[0]] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};
// for now not mandatory
export const validatePerks = () => {
  try {
    // perksSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<number, Record<string, string>> = {};
      error.errors.forEach((err) => {
        if (err.path && err.path[0] === 'perks' && typeof err.path[1] === 'number') {
          const idx = err.path[1] as number;
          if (!errors[idx]) errors[idx] = {};
          errors[idx][err.path[2] as string] = err.message;
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const propertyListingSchema = z.object({
  propertyType: z.number().min(1, 'Property Type is required'),
  leaseType: z.string().min(1, 'Lease Type is required'),
  leaseDuration: z.string().refine((val) => {
    if (val === 'leasehold') {
      return val.length > 0;
    }
    return true;
  }, 'Lease Duration is required for leasehold properties'),
  propertyName: z.string().min(1, 'Property Name is required'),
  description: z.string().min(1, 'Description is required'),
  bedroom: z.number().min(1, 'Bedrooms is required'),
  bathroom: z.number().min(1, 'Bathrooms is required'),
  area: z.number().min(1, 'Property Area is required'),
  propertyManager: z.string().min(1, 'Property Manager is required'),
  notary: z.string().min(1, 'Notary is required'),
  realtor: z.string().min(1, 'Realtor is required'),
  photos: z.array(z.any()).refine((photos) => {
    return photos.slice(0, 3).every(photo => photo !== null && photo !== '');
  }, 'Main Photo, Photo 2 and Photo 3 are required'),
  documents: z.array(
    z.object({
      url: z.string().min(1, 'Document link is required'),
      title: z.string().min(1, 'Document title is required'),
    })
  ).min(1, 'At least one document is required'),
  // Add other fields as needed
});

export type PropertyListingFormData = z.infer<typeof propertyListingSchema>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const validatePropertyListing = (form: any) => {
  try {
    propertyListingSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log(error, "error")
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path) {
          if (err.message === "Required") {
            errors[err.path[0]] = `${err.path[0]} is required`;
          } else {
            errors[err.path[0]] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const listingInfoSchema = z.object({
  totalAmountNeeded: z.number().min(1, 'Total amount needed is required and must be greater than 0'),
  financingDuration: z.number().min(1, 'Financing duration is required and must be at least 1 day'),
});

export const validateListingInfo = (form: unknown) => {
  try {
    listingInfoSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path) {
          if (err.message === "Required") {
            errors[err.path[0]] = `${err.path[0]} is required`;
          } else {
            errors[err.path[0]] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
}; 