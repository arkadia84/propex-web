"use client";

import Script from "next/script";
import { useUnifiedAuth } from "../_providers/UnifiedAuthProvider";
import { useAppSession } from "../_providers/SessionContext";

const DISMISSED_KEY = "google_one_tap_dismissed_until";
const DISMISS_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

function isDismissed(): boolean {
  try {
    const until = localStorage.getItem(DISMISSED_KEY);
    if (!until) return false;
    return Date.now() < parseInt(until, 10);
  } catch {
    return false;
  }
}

function setDismissed() {
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now() + DISMISS_DURATION_MS));
  } catch {
    // localStorage unavailable — silently ignore
  }
}

export default function GoogleOneTap() {
  const { loginGoogle } = useUnifiedAuth();
  const { status } = useAppSession();

  const handleCredentialResponse = async (response: any) => {
    await loginGoogle({ credential: response.credential });
  };

  const initializeGoogle = () => {
    if (!window.google) return;

    // Don't show if user is already authenticated
    if (status === "authenticated") return;

    // Don't show if user dismissed within the last 3 days
    if (isDismissed()) return;

    window.google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      callback: handleCredentialResponse,
      auto_select: false,
      itp_support: true,
      cancel_on_tap_outside: false,
    });

    // Display the One Tap prompt
    window.google.accounts.id.prompt((notification: any) => {
      if (notification.isNotDisplayed()) {
        console.warn("Google One Tap not displayed:", notification.getNotDisplayedReason());
      }

      if (notification.isSkippedMoment()) {
        console.warn("Google One Tap skipped:", notification.getSkippedReason());
      }

      // User clicked the close (X) button — suppress for 3 days
      if (notification.isDismissedMoment() && notification.getDismissedReason() === "user_cancel") {
        setDismissed();
      }
    });

    // Render the standard sign-in button as a fallback
    const buttonEl = document.getElementById("google-one-tap-button");
    if (buttonEl) {
      window.google.accounts.id.renderButton(buttonEl, {
        theme: "outline",
        size: "large",
        width: 250,
      });
    }
  };

  // Don't render the script at all if the user is already logged in
  if (status === "authenticated") return null;

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onLoad={initializeGoogle}
        strategy="afterInteractive"
      />
      {/* Hidden fallback button — mount it somewhere visible if One Tap is unavailable */}
      <div id="google-one-tap-button" style={{ display: "none" }} />
    </>
  );
}
