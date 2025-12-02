"use client";
import { useEffect, useState } from "react";
import { Button } from "./Button";
import { Input } from "./Input";
import { useMutation } from "@tanstack/react-query";
import { propexPublicAPI } from "@/app/_libs/axios";
import { IoCloseOutline } from "react-icons/io5";
import { useGlobalContext } from "../_providers/GlobalContextProvider";
import { useSession } from "next-auth/react";

export function EmailPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const { state } = useGlobalContext()
  const { data: session } = useSession();
  const { mutate: sendEmail, isPending } = useMutation({
    mutationFn: (email: string) => propexPublicAPI.post("/subscribe", { email }),
    onSuccess: () => {
      localStorage.setItem("emailSubmitted", "true");
      setIsOpen(false);
    },
    onError: () => {
      setError("Failed to subscribe");
    },
  });

  const handleSubmit = () => {
    sendEmail(email);
  };

  const handleSetEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(e.target.value)) {
      setError("Email is not valid");
    } else {
      setError("");
    }
    setEmail(e.target.value);
  };

  useEffect(() => {
    const emailSubmitted = localStorage.getItem("emailSubmitted");
    if (!emailSubmitted && !session?.user) {
      setIsOpen(true);
    }
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex h-full w-full items-center justify-center bg-black/70 p-6 backdrop-blur-sm transition-all duration-300 ${isOpen ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
    >
      <div
        className={`relative max-w-[480px] rounded-2xl bg-[#032E33] p-8 transition-all delay-500 duration-500 ${
          isOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-12 opacity-0"
        }`}
      >
        <button
          className="absolute top-4 right-4 text-white cursor-pointer"
          onClick={() => setIsOpen(false)}
        >
          <IoCloseOutline className="w-6 h-6" />
        </button>
        <h2 className="mb-4 text-2xl font-bold text-white">
          You&apos;re Early. That&apos;s Awesome.
        </h2>
        <p className="mb-6 text-gray-300">
          Drop your email to unlock beta access and try it before anyone else.
        </p>
        <div
          className={`relative flex gap-2 rounded-lg border-2 bg-white p-2 transition-all duration-300 ${error ? "border-red-500" : "border-white"}`}
        >
          <p className="absolute -bottom-5 left-0 text-xs font-medium text-red-500">{error}</p>
          <Input
            type="email"
            name="email"
            placeholder="Email"
            className="border-0 bg-white ring-white outline-0"
            value={email}
            onChange={handleSetEmail}
          />
          <Button
            onClick={handleSubmit}
            disabled={!email || isPending}
            className="cursor-pointer bg-[#C5F82A] text-black transition-all hover:bg-[#d4ff33] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Subscribing..." : "Subscribe"}
          </Button>
        </div>
      </div>
    </div>
  );
}
