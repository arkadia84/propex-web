import { Button } from "@/app/_components/Button";
import { RadioGroup, RadioGroupItem } from "@/app/_components/RadioGroup";
import { Label } from "@/app/_components/Label";
import { postSelectRole, setReferrer, updateProfile } from "@/app/_services/auth";
import { FcGoogle } from "react-icons/fc";
import { MdOutlineMailOutline } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useUser } from "@/app/_providers/UserProvider";
type FormData = {
  role: string;
  email: string;
  referralCode: string;
};

interface SelectRoleProps {
  formData: FormData;
  updateFormData: (data: Partial<FormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function SelectRole({ formData, updateFormData, onNext, onPrevious }: SelectRoleProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const { user, refetchUser } = useUser();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("formData", formData);
    if (formData.role) {
      try {
        // Safely get values from localStorage
        const firstName =
          typeof window !== "undefined" ? localStorage.getItem("firstName") || "" : "";
        const lastName =
          typeof window !== "undefined" ? localStorage.getItem("lastName") || "" : "";
        const fullName = `${firstName} ${lastName}`.trim() || "";
        const referralCode =
          typeof window !== "undefined" ? localStorage.getItem("referralCode") || "" : "";

        if (user?.role) {
          await updateProfile({
            name: fullName,
            role: formData.role === "property-owner" ? 2 : 1,
          });
        } else {
          await postSelectRole({
            accessToken: session?.accessToken || "",
            role: formData.role === "property-owner" ? 2 : 1,
          });
        }

        await updateProfile({
          name: fullName,
          role: formData.role === "property-owner" ? 2 : 1,
        });

        if (referralCode) {
          if (user?.refererId) return onNext();
          await setReferrer({
            referralCode: referralCode,
          });
        }

        // Refetch user data to update the cache with new role
        refetchUser();

        onNext();
      } catch (error) {
        console.log(error);
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        } else {
          toast.error("Failed to select role, please try again");
        }
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-[800px]">
      {/* Telegram Connection Status */}
      <div className="mb-8 flex items-center gap-3 rounded-xl bg-[#F7F9FB] px-6 py-2">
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
          <span className="font-semibold text-[#222222]">Connected with {session?.provider}</span>
          <span className="text-xs text-[#6D6D6D]">{formData.email}</span>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-base text-[#6D6D6D]">Register as</p>
      </div>

      <RadioGroup
        value={formData.role}
        onValueChange={(value: string) => updateFormData({ role: value })}
        className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        <div>
          <RadioGroupItem value="property-owner" id="property-owner" className="peer sr-only" />
          <Label
            htmlFor="property-owner"
            className="flex h-full cursor-pointer items-center gap-4 rounded-xl border border-[#E7E7E7] bg-white px-4 py-3 transition-all peer-data-[state=checked]:border-1 peer-data-[state=checked]:border-[#222222] hover:bg-[#F7F9FB]"
          >
            <div className="mt-1 flex-shrink-0">
              <div
                className={`h-5 w-5 rounded-full border ${formData.role === "property-owner" ? "border-[#00272C] bg-[#00272C]" : "border-[#999999]"} flex items-center justify-center`}
              >
                {formData.role === "property-owner" && (
                  <div className="h-2 w-2 rounded-full bg-white" />
                )}
              </div>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-[#222222]">Property Owner</p>
              <p className="text-xs text-[#6D6D6D]">
                I want to list my property and raise capital from global buyers
              </p>
            </div>
          </Label>
        </div>

        <div>
          <RadioGroupItem value="buyer" id="buyer" className="peer sr-only" />
          <Label
            htmlFor="buyer"
            className="flex h-full cursor-pointer items-center gap-4 rounded-xl border border-[#E7E7E7] bg-white px-4 py-3 transition-all peer-data-[state=checked]:border-1 peer-data-[state=checked]:border-[#222222] hover:bg-[#F7F9FB]"
          >
            <div className="mt-1 flex-shrink-0">
              <div
                className={`h-5 w-5 rounded-full border ${formData.role === "buyer" ? "border-[#00272C] bg-[#00272C]" : "border-[#999999]"} flex items-center justify-center`}
              >
                {formData.role === "buyer" && <div className="h-2 w-2 rounded-full bg-white" />}
              </div>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-[#222222]">Buyer</p>
              <p className="text-xs text-[#6D6D6D]">
                I want to buy properties from around the world through fractionalized asset
              </p>
            </div>
          </Label>
        </div>
      </RadioGroup>

      <hr className="border-t border-[#D9DFDF]" />

      <div className="mt-6 flex flex-col gap-2 md:flex-row md:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onPrevious}
          className="hover:text-white md:w-[200px]"
        >
          Previous: Create your Profile
        </Button>
        {/* <Button
          type="submit"
          disabled={!formData.role}
          className="bg-[#00272C] text-white hover:bg-[#00272C]/90 md:w-[200px]"
        >
          Next: KYC
        </Button> */}
        <Button
          type="button"
          onClick={async () => {
            try {
              // Safely get values from localStorage
              const firstName =
                typeof window !== "undefined" ? localStorage.getItem("firstName") || "" : "";
              const lastName =
                typeof window !== "undefined" ? localStorage.getItem("lastName") || "" : "";
              const fullName = `${firstName} ${lastName}`.trim() || "";

              await updateProfile({
                name: fullName,
                role: formData.role === "property-owner" ? 2 : 1,
              });

              // Clean up localStorage (client-side only)
              if (typeof window !== "undefined") {
                localStorage.removeItem("firstName");
                localStorage.removeItem("lastName");
                localStorage.removeItem("referralCode");
              }

              // Refetch user data to update the cache with new role
              refetchUser();

              // Navigate after a short delay to allow cache to update
              setTimeout(() => {
                if (formData.role === "property-owner") {
                  window.location.href = "/property-owner/listings";
                } else {
                  window.location.href = "/home";
                }
              }, 500);
            } catch (error: any) {
              if (error?.response?.data?.message) {
                toast.error(error.response.data.message);
              }
            }
          }}
          className="text-white md:w-[200px]"
          disabled={!formData.role}
        >
          Finish Registration
        </Button>
      </div>
    </form>
  );
}
