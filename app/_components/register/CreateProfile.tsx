import { useEffect, useState } from "react";
import { Button } from "@/app/_components/Button";
import { Input } from "@/app/_components/Input";
import { Label } from "@/app/_components/Label";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { jwtDecode } from "jwt-decode";
import { FcGoogle } from "react-icons/fc";
import { MdOutlineMailOutline } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import { useSearchParams } from "next/navigation";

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

interface GoogleTokenPayload {
  name?: string;
  given_name?: string;
  family_name?: string;
  email?: string;
  picture?: string;
  // properti lainnya
}

export function CreateProfile({ formData, updateFormData, onNext }: CreateProfileProps) {
  const { state } = useGlobalContext();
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) {
      // Simpan ke localStorage
      localStorage.setItem("firstName", formData.firstName);
      localStorage.setItem("lastName", formData.lastName);
      localStorage.setItem("referralCode", formData.referralCode);
      onNext();
    }
  };

  useEffect(() => {
    if (state.token) {
      getUserInfo();
    }
  }, [state.token]);

  const getUserInfo = async () => {
    if (!state.tokenGoogle) return;
    const decodedToken: GoogleTokenPayload = jwtDecode(state.tokenGoogle || "");
    updateFormData({
      firstName: decodedToken.given_name,
      lastName: decodedToken.family_name,
      referralCode: referralCode || localStorage.getItem("referralCode") || "",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Telegram Connection Info */}
      <div className="mb-8 flex items-center gap-3 rounded-xl bg-[#F7F9FB] px-6 py-2">
        <div className="h-6 w-6">
          {state.loginMethod === "email" ? (
            <MdOutlineMailOutline size={24} />
          ) : state.loginMethod === "google" ? (
            <FcGoogle size={24} />
          ) : state.loginMethod === "whatsapp" ? (
            <FaWhatsapp size={24} />
          ) : null}
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-[#222222]">Connected with {state.loginMethod}</span>
          <span className="text-xs text-[#6D6D6D]">{formData.email}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.firstName ? "border-red-500" : "border-[#D9DFDF]"}`}
          >
            <Label htmlFor="firstName" className="text-xs text-[#6D6D6D]">
              First Name
            </Label>
            <Input
              id="firstName"
              placeholder="Enter your First Name"
              value={formData.firstName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateFormData({ firstName: e.target.value })
              }
              className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
            />
          </div>
          {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
        </div>

        <div className="space-y-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.lastName ? "border-red-500" : "border-[#D9DFDF]"}`}
          >
            <Label htmlFor="lastName" className="text-xs text-[#6D6D6D]">
              Last Name
            </Label>
            <Input
              id="lastName"
              placeholder="Enter your Last Name"
              value={formData.lastName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateFormData({ lastName: e.target.value })
              }
              className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
            />
          </div>
          {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <div
          className={`rounded-lg border px-4 py-2 ${errors.lastName ? "border-red-500" : "border-[#D9DFDF]"}`}
        >
          <Label htmlFor="lastName" className="text-xs text-[#6D6D6D]">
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
            className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
          />
        </div>
        {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
      </div>

      <hr className="border-t border-[#D9DFDF]" />

      <Button type="submit" className="w-full bg-[#0F172A] text-white hover:bg-[#1E293B]">
        Next: Select your Role
      </Button>
    </form>
  );
}
