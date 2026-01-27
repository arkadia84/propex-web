"use client";
import { useRouter } from "next/navigation";
import { SecondaryButton } from "@/app/_components/landing/ui/Button";

export default function NotFound() {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <h1 className="text-4xl font-openSans-semibold ">404 - Page Not Found</h1>
      <p className="mt-4 text-lg text-center">
        Sorry, the page you are looking for does not exist.
      </p>
      <SecondaryButton onClick={() => router.push("/")} className="mt-6 ">
        Go back to Home
      </SecondaryButton>
    </div>
  );
}

