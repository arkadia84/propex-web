"use client";
import { AnimatePresence } from "framer-motion";

export function LoadingState({
  isLoading,
  message = "Loading...",
}: {
  isLoading: boolean;
  message?: string;
}) {
  return (
    <AnimatePresence>
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-t-4 border-white border-t-[#00272C]"></div>
            <p className="text-white">{message}</p>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
