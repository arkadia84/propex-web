import { useEffect, useState } from "react";
import { Button } from "@/app/_components/ui/NewButton";
import { Input } from "@/app/_components/ui/Input";
import { Label } from "@/app/_components/ui/Label";
import { FcGoogle } from "react-icons/fc";
import { MdOutlineMailOutline } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import { useSearchParams } from "next/navigation";
import { useAppSession } from "@/app/_providers/SessionContext";
import { useUser } from "@/app/_providers/UserProvider";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  referralCode: string;
};

interface CreateProfileProps {
  formData: FormData;
  updateFormData: (data: Partial<FormData>) => void;
  onNext: () => void;
}

export function CreateProfile({ formData, updateFormData, onNext }: CreateProfileProps) {
  const { session } = useAppSession();
  const { user } = useUser();
  const params = useSearchParams();
  const referralCode = params.get("ref");
  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
  });

  const validateForm = () => {
    const newErrors = {
      firstName: !formData.firstName ? "First name is required" : "",
      lastName: !formData.lastName ? "Last name is required" : "",
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error);
  };

  const handleSubmit = () => {
    if (validateForm()) {
      // Save to localStorage (client-side only)
      if (typeof window !== "undefined") {
        localStorage.setItem("firstName", formData.firstName);
        localStorage.setItem("lastName", formData.lastName);
        localStorage.setItem("referralCode", formData.referralCode);
      }
      onNext();
    }
  };

  useEffect(() => {
    if (user) {
      getUserInfo();
    }
  }, [user]);

  const getUserInfo = async () => {
    // For Google login, the user info is available via useUser
    if (session?.provider === "google" && user?.name) {
      const nameParts = user.name?.split(" ") || [];

      // Safely access localStorage (client-side only)
      const storedFirstName =
        typeof window !== "undefined" ? localStorage.getItem("firstName") || "" : "";
      const storedLastName =
        typeof window !== "undefined" ? localStorage.getItem("lastName") || "" : "";
      const storedReferralCode =
        typeof window !== "undefined" ? localStorage.getItem("referralCode") || "" : "";

      updateFormData({
        firstName: nameParts[0] || storedFirstName,
        lastName: nameParts.slice(1).join(" ") || storedLastName,
        referralCode: referralCode || storedReferralCode,
      });
    }
  };

  return (
    <form className="space-y-6">
      {/* Telegram Connection Info */}
      <div className="mb-8 flex items-center gap-3 rounded-xl bg-background-200 px-6 py-2">
        <div className="h-6 w-6">
          {session?.provider === "email" ? (
            <MdOutlineMailOutline size={24} />
          ) : session?.provider === "google" ? (
            <FcGoogle size={24} />
          ) : session?.provider === "whatsapp" ? (
            <FaWhatsapp size={24} />
          ) : null}
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">Connected with {session?.provider}</span>
          <span className="text-xs text-secondary">{formData.email}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.firstName ? "border-red-500" : "border-border"}`}
          >
            <Label htmlFor="firstName" className="text-xs text-secondary">
              First Name
            </Label>
            <Input
              id="firstName"
              placeholder="Enter your First Name"
              value={formData.firstName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateFormData({ firstName: e.target.value })
              }
              className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-tertiary"
            />
          </div>
          {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
        </div>

        <div className="space-y-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.lastName ? "border-red-500" : "border-border"}`}
          >
            <Label htmlFor="lastName" className="text-xs text-secondary">
              Last Name
            </Label>
            <Input
              id="lastName"
              placeholder="Enter your Last Name"
              value={formData.lastName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateFormData({ lastName: e.target.value })
              }
              className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-tertiary"
            />
          </div>
          {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <div className={`rounded-lg border border-border px-4 py-2`}>
          <Label htmlFor="lastName" className="text-xs text-secondary">
            Referral Code
          </Label>
          <Input
            id="referralCode"
            disabled={referralCode !== null}
            placeholder="Enter your Referral Code"
            value={formData.referralCode}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateFormData({ referralCode: e.target.value })
            }
            className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-tertiary"
          />
        </div>
      </div>

      <hr className="border-t border-border" />

      <Button
        type="button"
        onClick={handleSubmit}
        className="w-full bg-[#0F172A] text-white hover:bg-[#1E293B]"
      >
        Next: Select your Role
      </Button>
    </form>
  );
}
