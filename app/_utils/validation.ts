import { z } from "zod";
import { isValidWebsiteLink } from "../_helpers";
import { OfferType } from "../_types/property";

export const aboutPropertySchema = z.object({
  propertyType: z.number().optional(),
  offerType: z.nativeEnum(OfferType).optional(),
  leaseType: z.string().optional(),
  countryId: z.union([
    z.number().min(1, "Country is required"),
    z.null(),
    z.undefined(),
  ]).refine((val) => val !== null && val !== undefined && val >= 1, {
    message: "Country is required",
  }),
  provinceId: z.union([z.number(), z.null(), z.undefined()]).optional(),
  cityId: z.union([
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
  description: z.string().optional(),
  area: z.number().optional(),
  photos: z.array(z.any()).optional(),
});

export const contactsSchema = z.object({
  propertyManager: z.string().optional(),
  notary: z.string().optional(),
  realtor: z.string().optional(),
});

export const documentsSchema = z.object({
  documents: z
    .array(
      z.object({
        title: z.string().optional(),
        url: z.string().optional(),
        file: z.any().optional(),
        id: z.union([z.string(), z.number()]).optional(),
      })
    )
    .optional(),
});

export const perksSchema = z.object({
  perks: z
    .array(
      z
        .object({
          minToken: z.union([z.string(), z.number()]).optional(),
          maxToken: z.union([z.string(), z.number()]).optional(),
          description: z.string().optional(),
        })
        .superRefine((perk, ctx) => {
          if (
            perk.maxToken !== undefined &&
            perk.minToken !== undefined &&
            Number(perk.maxToken) < Number(perk.minToken)
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Maximum token must be greater than minimum token",
              path: ["maxToken"],
            });
          }
        })
    )
    .optional(),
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
  propertyType: z.number().optional(),
  offerType: z.nativeEnum(OfferType).optional(),
  leaseType: z.string().optional(),
  propertyName: z.string().min(1, "Property Name is required"),
  countryId: z.union([
    z.number().min(1, "Country is required"),
    z.null(),
    z.undefined(),
  ]).refine((val) => val !== null && val !== undefined && val >= 1, {
    message: "Country is required",
  }),
  cityId: z.union([
    z.number().min(1, "City is required"),
    z.null(),
    z.undefined(),
  ]).refine((val) => val !== null && val !== undefined && val >= 1, {
    message: "City is required",
  }),
  totalAmountNeeded: z.number().min(1, "Total amount needed is required and must be greater than 0"),
  minimumRaise: z.number().min(1, "Minimum raised is required and must be greater than 0"),
  description: z.string().optional(),
  area: z.number().optional(),
  propertyManager: z.string().optional(),
  notary: z.string().optional(),
  realtor: z.string().optional(),
  photos: z.array(z.any()).optional(),
  documents: z
    .array(
      z.object({
        title: z.string().optional(),
        url: z.string().optional(),
        file: z.any().optional(),
        id: z.union([z.string(), z.number()]).optional(),
      })
    )
    .optional(),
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
    totalAmountNeeded: z.number().min(1, "Total amount needed is required and must be greater than 0"),
    minimumRaise: z.number().min(1, "Minimum raised is required and must be greater than 0"),
    financingDuration: z.number().optional(),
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
  averageDailyRate: z.number().optional(),
  occupanceRate: z.number().optional(),
  pastAPY: z.number().optional(),
  grossRentalIncome: z.number().optional(),
  netOperatingIncome: z.number().optional(),
  expensesAnnual: z.number().optional(),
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
