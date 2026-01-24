import { z } from "zod";
import { isValidWebsiteLink } from "../_helpers";

export const aboutPropertySchema = z.object({
  propertyType: z.number().min(1, "Property Type is required"),
  leaseType: z.string().min(1, "Lease Type is required"),
  // leaseDuration: z.string().refine((val) => {
  //   if (val === 'leasehold') return val.length > 0;
  //   return true;
  // }, 'Lease Duration is required for leasehold properties'),
  countryId: z.union([
    z.number().min(1, "Country is required"),
    z.null(),
    z.undefined(),
  ]).refine((val) => val !== null && val !== undefined && val >= 1, {
    message: "Country is required",
  }),
  provinceId: z.union([
    z.number().min(1, "City is required"),
    z.null(),
    z.undefined(),
  ]).refine((val) => val !== null && val !== undefined && val >= 1, {
    message: "City is required",
  }),
  airbnbLink: z
    .string()
    .nullable()
    .optional()
    .refine(
      (val) => !val || val.trim() === "" || isValidWebsiteLink(val),
      "Please enter a valid link"
    ),
  propertyName: z.string().min(1, "Property Name is required"),
  description: z.string().refine((val) => {
    // Handle both plain text and Quill JSON content
    if (!val || val.trim() === "") return false;

    // If it's Quill JSON content, check if it has actual content
    try {
      const parsed = JSON.parse(val);
      if (parsed.ops && Array.isArray(parsed.ops)) {
        // Check if any operation has actual text content
        return parsed.ops.some((op: { insert?: string }) => {
          if (op.insert && typeof op.insert === "string") {
            return op.insert.trim() !== "" && op.insert !== "\n";
          }
          return false;
        });
      }
    } catch {
      // If not valid JSON, treat as plain text
      return val.trim() !== "";
    }

    return val.trim() !== "";
  }, "Description is required"),
  // bedroom: z.number().min(1, 'Bedrooms is required'),
  // bathroom: z.number().min(1, 'Bathrooms is required'),
  area: z.number().min(1, "Property Area is required"),
  photos: z.array(z.any()).refine((photos) => {
    return photos.slice(0, 3).every((photo) => photo !== null && photo !== "");
  }, "Main Photo, Photo 2 and Photo 3 are required"),
});

export const contactsSchema = z.object({
  propertyManager: z.string().min(1, "Property Manager is required"),
  notary: z.string().min(1, "Notary is required"),
  realtor: z.string().min(1, "Property Owner is required"),
});

export const documentsSchema = z.object({
  documents: z
    .array(
      z
        .object({
          title: z.string().min(1, "Document title is required"),
          url: z.string().optional(),
          file: z.any().optional(),
          id: z.union([z.string(), z.number()]).optional(),
        })
        .superRefine((doc, ctx) => {
          // Document must have either a file (new upload) or URL (existing document)
          if (!doc.file && (!doc.url || doc.url.trim() === "")) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Document file is required",
              path: ["file"],
            });
          }
        })
    )
    .min(1, "At least one document is required"),
});

export const perksSchema = z.object({
  perks: z.array(
    z
      .object({
        minToken: z.union([z.string(), z.number()]).refine(
          (val) => {
            if (typeof val === "string") {
              return val.trim() !== "";
            }
            if (typeof val === "number") {
              return !isNaN(val);
            }
            return false;
          },
          { message: "Minimum token is required" }
        ),
        maxToken: z.union([z.string(), z.number()]).refine(
          (val) => {
            if (typeof val === "string") {
              return val.trim() !== "";
            }
            if (typeof val === "number") {
              return !isNaN(val);
            }
            return false;
          },
          { message: "Maximum token is required" }
        ),
        description: z.string().min(1, "Description is required"),
      })
      .superRefine((perk, ctx) => {
        if (Number(perk.maxToken) < Number(perk.minToken)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Maximum token must be greater than minimum token",
            path: ["maxToken"],
          });
        }
      })
  ),
});

export const validateAboutProperty = (form: any) => {
  try {
    aboutPropertySchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 0) {
          const pathKey = String(err.path[0]);
          if (err.message === "Required") {
            errors[pathKey] = `${pathKey} is required`;
          } else {
            errors[pathKey] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const validateContacts = (form: any) => {
  try {
    contactsSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 0) {
          const pathKey = String(err.path[0]);
          if (err.message === "Required") {
            errors[pathKey] = `${pathKey} is required`;
          } else {
            errors[pathKey] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const validateDocuments = (form: any) => {
  try {
    documentsSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 0) {
          const pathKey = String(err.path[0]);
          if (err.message === "Required") {
            errors[pathKey] = `${pathKey} is required`;
          } else {
            errors[pathKey] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};
// for now not mandatory

export const validatePerks = (form: any) => {
  try {
    perksSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<number, Record<string, string>> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 1 && err.path[0] === "perks" && typeof err.path[1] === "number") {
          const idx = err.path[1] as number;
          if (!errors[idx]) errors[idx] = {};
          if (err.path.length > 2) {
            errors[idx][err.path[2] as string] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const propertyListingSchema = z.object({
  propertyType: z.number().min(1, "Property Type is required"),
  leaseType: z.string().min(1, "Lease Type is required"),
  // leaseDuration: z.string().refine((val) => {
  //   if (val === 'leasehold') {
  //     return val.length > 0;
  //   }
  //   return true;
  // }, 'Lease Duration is required for leasehold properties'),
  propertyName: z.string().min(1, "Property Name is required"),
  description: z.string().min(1, "Description is required"),
  // bedroom: z.number().min(1, 'Bedrooms is required'),
  // bathroom: z.number().min(1, 'Bathrooms is required'),
  area: z.number().min(1, "Property Area is required"),
  propertyManager: z.string().min(1, "Property Manager is required"),
  notary: z.string().min(1, "Notary is required"),
  realtor: z.string().min(1, "Property Owner is required"),
  photos: z.array(z.any()).refine((photos) => {
    return photos.slice(0, 3).every((photo) => photo !== null && photo !== "");
  }, "Main Photo, Photo 2 and Photo 3 are required"),
  documents: z
    .array(
      z
        .object({
          title: z.string().min(1, "Document title is required"),
          url: z.string().optional(),
          file: z.any().optional(),
          id: z.union([z.string(), z.number()]).optional(),
        })
        .superRefine((doc, ctx) => {
          // Document must have either a file (new upload) or URL (existing document)
          if (!doc.file && (!doc.url || doc.url.trim() === "")) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Document file is required",
              path: ["file"],
            });
          }
        })
    )
    .min(1, "At least one document is required"),
  // Add other fields as needed
});

export type PropertyListingFormData = z.infer<typeof propertyListingSchema>;

export const validatePropertyListing = (form: any) => {
  try {
    propertyListingSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 0) {
          const pathKey = String(err.path[0]);
          if (err.message === "Required") {
            errors[pathKey] = `${pathKey} is required`;
          } else {
            errors[pathKey] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const listingInfoSchema = z
  .object({
    totalAmountNeeded: z
      .number()
      .min(1, "Total amount needed is required and must be greater than 0"),
    minimumRaise: z.number().min(1, "Minimum raised is required and must be greater than 0"),
    financingDuration: z
      .number()
      .min(1, "Financing duration is required and must be at least 1 day"),
  })
  .superRefine((data, ctx) => {
    if (data.minimumRaise >= data.totalAmountNeeded) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Minimum raise cannot be greater than total amount needed",
        path: ["minimumRaise"],
      });
    }
  });

export const validateListingInfo = (form: unknown) => {
  try {
    listingInfoSchema.parse(form);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 0) {
          const pathKey = String(err.path[0]);
          if (err.message === "Required") {
            errors[pathKey] = `${pathKey} is required`;
          } else {
            errors[pathKey] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};

export const performanceSchema = z.object({
  averageDailyRate: z.number().min(1, "Average daily rate is required and must be greater than 0"),
  occupanceRate: z.number().min(1, "Occupance rate is required and must be greater than 0"),
  pastAPY: z.number().min(1, "Past APY is required and must be greater than 0"),
  grossRentalIncome: z
    .number()
    .min(1, "Gross rental income is required and must be greater than 0"),
  netOperatingIncome: z
    .number()
    .min(1, "Net operating income is required and must be greater than 0"),
  expensesAnnual: z.number().min(1, "Expenses annual is required and must be greater than 0"),
});

export const validatePerformance = (form: { performance: unknown }) => {
  try {
    performanceSchema.parse(form.performance);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((err: z.ZodIssue) => {
        if (err.path && err.path.length > 0) {
          const pathKey = String(err.path[0]);
          if (err.message === "Required") {
            errors[pathKey] = `${pathKey} is required`;
          } else {
            errors[pathKey] = err.message;
          }
        }
      });
      return { success: false, errors };
    }
    return { success: false, errors: {} };
  }
};
