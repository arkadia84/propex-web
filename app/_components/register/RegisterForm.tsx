"use client";
import { FC, useState, useEffect } from "react";
import { Steps } from "@/app/_components/register/Steps";
import { CreateProfile } from "@/app/_components/register/CreateProfile";
import { SelectRole } from "@/app/_components/register/SelectRole";
// import { KYCVerification } from "@/app/_components/register/KYCVerification"
import ModalTermsAndConditions from "./ModalTermsAndConditions";
import ModalAccountCreated from "./ModalAccountCreated";
import { RegisterStep, getStepStatus } from "@/app/_constants/register";
import { usePathname, useSearchParams } from "next/navigation";
import { useUser } from "@/app/_providers/UserProvider";

interface RegisterFormProps {
  currentStep: number;
  onNext: () => void;
  onPrevious: () => void;
}

const RegisterForm: FC<RegisterFormProps> = ({ currentStep, onNext, onPrevious }) => {
  const pathname = usePathname();
  const { user } = useUser();
  const [steps, setSteps] = useState<RegisterStep[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    // Update steps status based on current path
    setSteps(getStepStatus(pathname));
  }, [pathname]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalAccountCreatedOpen, setIsModalAccountCreatedOpen] = useState(false);
  const params = useSearchParams();
  const referralCode = params.get("ref");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    referralCode: referralCode || "",
    isVerified: user?.verified || false,
  });

  // Load data from localStorage after component mounts (client-side only)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedFirstName = localStorage.getItem("firstName") || "";
      const storedLastName = localStorage.getItem("lastName") || "";
      const storedReferralCode = localStorage.getItem("referralCode") || "";

      setFormData((prev) => ({
        ...prev,
        firstName: storedFirstName,
        lastName: storedLastName,
        referralCode: referralCode || storedReferralCode,
      }));
    }
  }, [referralCode]);

  const updateFormData = (data: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  if (!isMounted) return null;

  return (
    <>
      <div className="flex w-full justify-center gap-8 max-md:flex-col">
        {/* Left side - Steps */}
        <div className="w-[240px] shrink-0 max-md:hidden">
          <Steps steps={steps} />
        </div>

        {/* Right side - Form */}
        <div className="w-full max-w-[774px] max-md:mt-8">
          <div className="rounded-3xl bg-white p-6 shadow-md">
            <div className="mb-8 flex flex-col space-y-2">
              <h1 className="text-4xl font-bold">
                {steps.find((step) => step.link === pathname)?.name}
              </h1>
              <p className="text-foreground">
                {currentStep === 1 &&
                  "Provide your personal details to help us set up your profile"}
                {currentStep === 2 &&
                  "Choose the role that will define how you'll be using the app"}
                {/* {currentStep === 3 && "Verify your identity by completing the KYC process to ensure a secure and trusted experience"} */}
              </p>
            </div>

            {currentStep === 1 && (
              <CreateProfile formData={formData} updateFormData={updateFormData} onNext={onNext} />
            )}
            {currentStep === 2 && (
              <SelectRole
                formData={formData}
                updateFormData={updateFormData}
                onNext={onNext}
                onPrevious={onPrevious}
              />
            )}
            {/* KYC step commented out - only 2 steps now: SelectRole and RegisterForm */}
            {/* {currentStep === 3 && (
              <KYCVerification
                formData={formData}
                updateFormData={updateFormData}
                onPrevious={onPrevious}
                setIsModalOpen={setIsModalOpen}
              />
            )} */}
          </div>
        </div>
      </div>
      <ModalTermsAndConditions
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        name={user?.name || ""}
        email={user?.email || ""}
        userType={Number(user?.role) === 2 ? "Property Owner" : "Investor"}
        setIsModalAccountCreatedOpen={setIsModalAccountCreatedOpen}
        title="Create your Profile"
        showFooter={true}
        showProfile={true}
      />

      <ModalAccountCreated
        isOpen={isModalAccountCreatedOpen}
        onClose={() => setIsModalAccountCreatedOpen(false)}
      />
    </>
  );
};

export default RegisterForm;
