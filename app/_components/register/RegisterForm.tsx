"use client"
import { useState } from "react"
import { Steps } from "@/app/_components/register/Steps"
import { CreateProfile } from "@/app/_components/register/CreateProfile"
import { SelectRole } from "@/app/_components/register/SelectRole"
import { KYCVerification } from "@/app/_components/register/KYCVerification"
import CreateProfileModal from "./ModalCreateProfile"
import ModalAccountCreated from "./ModalAccountCreated"

export type RegisterStep = {
  id: number
  name: string
  status: "complete" | "current" | "upcoming"
}

const initialSteps: RegisterStep[] = [
  { id: 1, name: "Create your Profile", status: "current" },
  { id: 2, name: "Select your Role", status: "upcoming" },
  { id: 3, name: "KYC", status: "upcoming" },
]

export default function RegisterForm() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalAccountCreatedOpen, setIsModalAccountCreatedOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1)
  const [steps, setSteps] = useState(initialSteps)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "",
    telegramId: "@ab321sa",
    isVerified: false
  })

  const updateStep = (stepNumber: number) => {
    setCurrentStep(stepNumber)
    setSteps(steps.map(step => ({
      ...step,
      status: step.id === stepNumber 
        ? "current"
        : step.id < stepNumber 
          ? "complete" 
          : "upcoming"
    })))
  }

  const handleNext = () => {
    if (currentStep < 3) {
      updateStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      updateStep(currentStep - 1)
    }
  }

  const updateFormData = (data: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...data }))
  }

  return (
    <>
      <div className="flex gap-8 w-full justify-center">
        {/* Left side - Steps */}
        <div className="w-[240px] shrink-0">
          <Steps steps={steps} />
        </div>

        {/* Right side - Form */}
        <div className="w-full max-w-[726px]">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex flex-col space-y-2 mb-8">
              <h1 className="text-4xl font-bold">
                {steps.find(step => step.status === "current")?.name}
              </h1>
              <p className="text-[#222222]">
                {currentStep === 1 && "Provide your personal details to help us set up your profile"}
                {currentStep === 2 && "Choose the role that will define how you'll be using the app"}
                {currentStep === 3 && "Verify your identity by completing the KYC process to ensure a secure and trusted experience"}
              </p>
            </div>

            {currentStep === 1 && (
              <CreateProfile 
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
              />
            )}
            {currentStep === 2 && (
              <SelectRole
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
                onPrevious={handlePrevious}
              />
            )}
            {currentStep === 3 && (
              <KYCVerification
                formData={formData}
                updateFormData={updateFormData}
                onPrevious={handlePrevious}
                setIsModalOpen={setIsModalOpen}
              />
            )}
          </div>
        </div>
      </div>
      <CreateProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        name={formData.firstName + " " + formData.lastName}
        email={formData.email}
        userType={formData.role}
        setIsModalAccountCreatedOpen={setIsModalAccountCreatedOpen}
      />

      <ModalAccountCreated
        isOpen={isModalAccountCreatedOpen}
        onClose={() => setIsModalAccountCreatedOpen(false)}
        email={formData.email}
        name={formData.firstName + " " + formData.lastName}
        userType={formData.role}
      />
    </>
  )
} 