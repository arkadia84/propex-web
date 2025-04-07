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
    console.log(error);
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
