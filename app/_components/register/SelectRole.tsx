import { Button } from "@/app/_components/ui/NewButton";
import { RadioGroup, RadioGroupItem } from "@/app/_components/ui/RadioGroup";
import { Label } from "@/app/_components/ui/Label";
import { setReferrer, updateProfile } from "@/app/_services/auth";
import { FcGoogle } from "react-icons/fc";
import { MdOutlineMailOutline } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import { toast } from "react-hot-toast";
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
  const { user, refetchUser } = useUser();

  return (
    <div className="mx-auto max-w-[800px]">
      {/* Telegram Connection Status */}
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

      <div className="mb-6">
        <p className="text-base text-secondary">Register as</p>
      </div>

      <RadioGroup
        value={formData.role}
        onValueChange={(value: string) => updateFormData({ role: value })}
        className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        <div>
          <RadioGroupItem value="property-owner" id="property-owner" className="peer sr-only" disabled />
          <Label
            htmlFor="property-owner"
            className="relative flex h-full cursor-not-allowed items-center gap-4 rounded-xl border border-border-200 bg-background-200 px-4 py-3 opacity-60"
            // className="flex h-full cursor-pointer items-center gap-4 rounded-xl border border-border-200 bg-white px-4 py-3 transition-all peer-data-[state=checked]:border-1 peer-data-[state=checked]:border-foreground hover:bg-background-200"
          >
            <div className="mt-1 flex-shrink-0">
              <div
                className={`flex h-5 w-5 items-center justify-center rounded-full border border-[#999999] bg-border-200`}
                // className={`h-5 w-5 rounded-full border ${formData.role === "property-owner" ? "border-primary bg-primary" : "border-[#999999]"} flex items-center justify-center`}
              >
                {/* No inner dot since it's disabled */}
                {/* {formData.role === "property-owner" && (
                  <div className="h-2 w-2 rounded-full bg-white" />
                )} */}
              </div>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">Property Owner</p>
              <p className="text-xs text-secondary">
                I want to list my property and raise capital from global buyers
              </p>
            </div>
          </Label>
        </div>

        <div>
          <RadioGroupItem value="buyer" id="buyer" className="peer sr-only" />
          <Label
            htmlFor="buyer"
            className="flex h-full cursor-pointer items-center gap-4 rounded-xl border border-border-200 bg-white px-4 py-3 transition-all peer-data-[state=checked]:border-1 peer-data-[state=checked]:border-foreground hover:bg-background-200"
          >
            <div className="mt-1 flex-shrink-0">
              <div
                className={`h-5 w-5 rounded-full border ${formData.role === "buyer" ? "border-primary bg-primary" : "border-[#999999]"} flex items-center justify-center`}
              >
                {formData.role === "buyer" && <div className="h-2 w-2 rounded-full bg-white" />}
              </div>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">Buyer</p>
              <p className="text-xs text-secondary">
                I want to buy properties from around the world through fractionalized asset
              </p>
            </div>
          </Label>
        </div>
      </RadioGroup>

      <hr className="border-t border-border" />

      <div className="mt-6 flex flex-col gap-2 md:flex-row md:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onPrevious}
          size="xl"
          className="hover:text-white"
        >
          Previous: Create your Profile
        </Button>
        {/* <Button
          type="submit"
          disabled={!formData.role}
          className="bg-primary text-white hover:bg-primary/90 md:w-[200px]"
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
              const referralCode =
                typeof window !== "undefined" ? localStorage.getItem("referralCode") || "" : "";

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

              // Clean up localStorage (client-side only)
              if (typeof window !== "undefined") {
                localStorage.removeItem("firstName");
                localStorage.removeItem("lastName");
                localStorage.removeItem("referralCode");
              }

              // Refetch user data and WAIT for it to complete before navigating
              await refetchUser();

              // Navigate after refetch is complete
              if (formData.role === "property-owner") {
                window.location.href = "/property-owner/listings";
              } else {
                window.location.href = "/home";
              }
            } catch (error: any) {
              if (error?.response?.data?.message) {
                toast.error(error.response.data.message);
              }
            }
          }}
          size="xl"
          className="text-white"
          disabled={!formData.role}
        >
          Finish Registration
        </Button>
      </div>
    </div>
  );
}
