"use client";
import { Schema, JSONSchemaType } from "ajv";
import CryptoJsHelper from "./crypto-js-helper";
import { useEffect, useReducer, useRef } from "react";
import { LeaseType } from "../_types/property";

const cryptoJsHelper = new CryptoJsHelper();

export interface MinimizedStatePersistentConfig<T> {
  persistentName: string;
  schema: Schema | JSONSchemaType<T>;
}

export const useMinimizedState = <T extends object>(
  initialState: T,
  persistentConfig?: MinimizedStatePersistentConfig<T>
) => {
  const getSafeInitState = (config: MinimizedStatePersistentConfig<T>): T => {
    try {
      const ls = localStorage.getItem(config.persistentName);

      if (ls && cryptoJsHelper.decrypt(ls)) {
        const decrypLs = cryptoJsHelper.decrypt(ls);

        if (isJsonString(decrypLs)) return JSON.parse(decrypLs);
        else return initialState;
      } else return initialState;
    } catch (_err) {
      return initialState;
    }
  };

  return useReducer(
    (s: T, ns: Partial<T>) => {
      const result = { ...s, ...ns };

      if (persistentConfig)
        localStorage.setItem(
          persistentConfig.persistentName,
          cryptoJsHelper.encrypt(JSON.stringify(result))
        );

      return result;
    },
    persistentConfig ? getSafeInitState(persistentConfig) : initialState
  );
};

export const isJsonString = (jsonString: string) => {
  try {
    JSON.parse(jsonString);

    return true;
  } catch (_err) {
    return false;
  }
};

export const debounce = <T extends (...args: any) => any>(func: T, wait?: number) => {
  let timeout: NodeJS.Timeout | number | undefined;

  return (...args: any) => {
    const later = () => {
      timeout = undefined;

      func(...args);
    };

    clearTimeout(timeout as number | undefined);

    timeout = setTimeout(later, wait);
  };
};

export const useDebounce = <T extends Array<any>>(
  func: (...args: [...T]) => void,
  args: T,
  wait?: number,
  funcBeforeDebounce?: () => void
) => {
  const debounceProcess = useRef(debounce(func, wait));

  const listener = () => {
    funcBeforeDebounce?.();
    debounceProcess.current(...args);
  };

  useEffect(listener, [...args]);
};

export const updateValuePrice = (value: number) => {
  if (value !== undefined && value !== null) {
    if (value === 0) return "$0";
    return Number(value).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }
  return "$0";
};

export const safePercent = (numerator: number, denominator: number, fractionDigits = 2) => {
  if (!denominator || isNaN(numerator) || isNaN(denominator)) return "0.00";
  const val = (numerator / denominator) * 100;
  if (!isFinite(val)) return "0.00";
  return val.toFixed(fractionDigits);
};

export function toTitleCaseLocation(str: string = ""): string {
  return str
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const formatNumber = (value: number) => {
  if (value === undefined || value === null) return "0";
  return value.toLocaleString("en-US");
};

export const calculateValueSold = (value: number, tokenTotal: number, tokenSold: number) => {
  return formatNumber((value * tokenSold) / tokenTotal);
};

export const calculateValueSoldPercentage = (tokenTotal: number, tokenSold: number) => {
  if (!tokenTotal || isNaN(tokenSold) || isNaN(tokenTotal)) return "0";
  const val = (tokenSold / tokenTotal) * 100;
  if (!isFinite(val)) return "0";
  return val.toFixed(2);
};

export const parseFormattedNumber = (value: string) => {
  if (!value) return 0;
  const num = Number(value.replace(/,/g, ""));
  return isNaN(num) ? 0 : num;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);

  // Format the date
  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();

  return `${day} ${month} ${year}`;
};

export const formatDateWithTime = (dateString: string): string => {
  const date = new Date(dateString);

  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const hourStr = hours.toString().padStart(2, "0");

  return `${day} ${month} ${year}, ${hourStr}:${minutes} ${ampm}`;
};

/** Label for buyer-facing cards (maps API `leaseType` + duration). */
export const getPropertyCardOwnershipLabel = (
  leaseType: number | undefined,
  leaseDuration?: number
): string => {
  if (leaseType === LeaseType.YEARLY_RENT) return "Yearly";
  if (leaseType === LeaseType.FREEHOLD) return "Freehold";
  if (leaseType === LeaseType.LEASEHOLD) {
    return leaseDuration ? `Leasehold (${leaseDuration} Years)` : "Leasehold";
  }
  if (leaseDuration) return `Leasehold (${leaseDuration} Years)`;
  return "Freehold";
};

/** Owner listing form string → API numeric leaseType. */
export const leaseTypeFormValueToApi = (leaseType: string): string => {
  if (leaseType === "leasehold") return "2";
  if (leaseType === "yearly_rent") return "3";
  return "1";
};

/** Owner listing form lease fields → display string. */
export const formatOwnerListingLeaseLabel = (
  leaseType: string,
  leaseDuration?: string | number
): string => {
  if (leaseType === "yearly_rent") return "Yearly";
  if (leaseType === "freehold") return "Freehold";
  return leaseDuration ? `Leasehold (${leaseDuration} Years)` : "Leasehold";
};

export const getPropertyType = (type: number) => {
  if (type !== undefined && type !== null) {
    if (Number(type) === 1) return "Villa";
    if (Number(type) === 2) return "Apartment";
    if (Number(type) === 3) return "Hotel";
    if (Number(type) === 4) return "Yacht";
    if (Number(type) === 5) return "Land";
  }
  return type;
};

export const isValidWebsiteLink = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};