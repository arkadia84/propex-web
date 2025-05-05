import { useEffect, useState } from "react";
import { Button } from "@/app/_components/Button";
import { Input } from "@/app/_components/Input";
import { Label } from "@/app/_components/Label";
import { Eye, EyeOff } from "lucide-react";
import IconTelegram from "@/app/_assets/svg/IconTelegram";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { jwtDecode } from "jwt-decode";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  telegramId: string;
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
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const validateForm = () => {
    const newErrors = {
      firstName: !formData.firstName ? "First name is required" : "",
      lastName: !formData.lastName ? "Last name is required" : "",
      email: !formData.email
        ? "Email is required"
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
          ? "Invalid email format"
          : "",
      password: !formData.password
        ? "Password is required"
        : formData.password.length < 8
          ? "Password must be at least 8 characters"
          : "",
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) {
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
      email: decodedToken.email,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Telegram Connection Info */}
      <div className="mb-8 flex items-center gap-3 rounded-xl bg-[#F7F9FB] px-6 py-2">
        <div className="h-6 w-6">
          <IconTelegram />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-[#222222]">Connected with Telegram</span>
          <span className="text-xs text-[#6D6D6D]">{formData.telegramId}</span>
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

      <div className="mb-8 grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.email ? "border-red-500" : "border-[#D9DFDF]"}`}
          >
            <Label htmlFor="email" className="text-xs text-[#6D6D6D]">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your Email"
              value={formData.email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateFormData({ email: e.target.value })
              }
              className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
            />
          </div>
          {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
        </div>

        <div className="space-y-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.password ? "border-red-500" : "border-[#D9DFDF]"}`}
          >
            <Label htmlFor="password" className="text-xs text-[#6D6D6D]">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create your Password"
                value={formData.password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  updateFormData({ password: e.target.value })
                }
                className="h-auto border-none bg-transparent p-0 shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
        </div>
      </div>

      <hr className="border-t border-[#D9DFDF]" />

      <Button type="submit" className="w-full bg-[#0F172A] text-white hover:bg-[#1E293B]">
        Next: Select your Role
      </Button>
    </form>
  );
}
