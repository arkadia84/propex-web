import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge multiple class names using clsx and tailwind-merge.
 * @param inputs - An array of class values to merge.
 * @returns A string of merged class names.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Shortens a given address by showing only the first few characters and the last few characters.
 * @param address - The address to shorten.
 * @param startChars - The number of characters to show at the beginning of the address.
 * @param endChars - The number of characters to show at the end of the address.
 * @returns The shortened address.
 */
export const shortenAddress = (address: string, startChars = 4, endChars = 4) => {
  try {
    return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
  } catch (error) {
    return address;
  }
};

/**
 * Scrolls to a specific section of the page with a smooth behavior.
 * @param sectionId - The ID of the section to scroll to.
 */
export const scrollToSection = (sectionId: string) => {
  const scrollTo = () => {
    const section = document.getElementById(sectionId);
    const navbarHeight = document.getElementById("header")?.offsetHeight || 0;
    if (section) {
      window.scrollTo({
        top: section.offsetTop - navbarHeight,
        behavior: "smooth",
      });
    }
  };

  if (window.location.pathname === `/`) {
    scrollTo();
  } else {
    window.location.href = `/#${sectionId}`;
    window.addEventListener("load", scrollTo, { once: true });
  }
};

/**
 * Navigates to a specific URL.
 * @param url - The URL to navigate to.
 */
export const navigateTo = (url: string) => {
  if (!url) return;
  const isInternalUrl = url.startsWith("/");
  const isExternalUrl = url.startsWith("http");
  if (isInternalUrl) window.location.href = url;
  else if (isExternalUrl) window.open(url, "_blank");
  else scrollToSection(url);
};

/**
 * Calculates the number of days left in a financing period, given the published date and total duration.
 *
 * @param publishedAt - The date the financing started (ISO string or date string).
 * @param totalDays - The total number of days for the financing period.
 * @returns The number of days left. If the period has ended, returns 0.
 *
 * Example:
 *   If publishedAt is 3 days ago and totalDays is 10, returns 7.
 *   If publishedAt is 12 days ago and totalDays is 10, returns 0.
 */
export function calculateFinancingDuration(publishedAt: string, totalDays: number): number {
  const startDate = new Date(publishedAt);
  const now = new Date();
  // Calculate the difference in milliseconds
  const diffTime = now.getTime() - startDate.getTime();
  // Convert milliseconds to days
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  // Calculate days left
  const daysLeft = totalDays - diffDays;
  // If the period has ended, return 0
  return daysLeft > 0 ? daysLeft : 0;
}

export function getUrlExplorer(hash: string) {
  const explorerUrl = "https://basescan.org/tx/";
  // const explorerUrlTestnet = 'https://jiffyscan.xyz/userOpHash/';

  return `${explorerUrl}${hash}`;
}

// Function to get initials from name, maximum 2 characters and remove special symbols
export const getInitials = (name: string) => {
  if (!name) return "";
  return name.split(" ").map((word) => word[0]).join("").toUpperCase().slice(0, 2);
};
