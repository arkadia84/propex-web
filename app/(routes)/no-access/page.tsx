"use client";

import React from "react";

export default function NoAccessPage() {
  return (
    <div className="flex min-h-[calc(100vh-72px)] w-full items-center justify-center bg-white px-4 py-8">
      <div className="w-full max-w-md text-center">
        <h1 className="mb-4 text-3xl font-bold text-foreground">
          We&apos;re very sorry, Century21 isn&apos;t available in this country
        </h1>
        <p className="text-base text-secondary">
          Thank you for your interest. Please check back later for updates.
        </p>
      </div>
    </div>
  );
}

