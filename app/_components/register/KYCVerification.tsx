import { Button } from "@/app/_components/Button"
import Image from "next/image"
type FormData = {
  isVerified: boolean
}

interface KYCVerificationProps {
  formData: FormData
  updateFormData: (data: Partial<FormData>) => void
  onPrevious: () => void
  setIsModalOpen: (isOpen: boolean) => void
}

export function KYCVerification({ formData, updateFormData, onPrevious, setIsModalOpen }: KYCVerificationProps) {
  const handleVerification = () => {
    // This would typically integrate with a KYC service
    // For now, we'll just simulate the verification
    updateFormData({ isVerified: true })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <div className="relative w-24 h-24">
          <Image
            src="/images/kyc-icon.png"
            alt="KYC Verification"
            className="w-full h-full pointer-events-none"
            width={96}
            height={96}
          />
        </div>

        <div className="flex flex-col space-y-2">
          <h3 className="text-lg font-medium">
            Complete KYC Process
          </h3>
          <button className={`text-xs font-semibold ${formData.isVerified ? "text-[#006609] bg-[#CCFFD0]" : "text-[#454D10] bg-[#F6FFDC]"} py-1 px-3 rounded-full`}>
            {formData.isVerified
              ? "ACCOUNT VERIFIED"
              : "PENDING VERIFICATION"}
          </button>
          {!formData.isVerified ?
            <Button
              type="button"
              onClick={handleVerification}
              className="md:w-[200px] text-white"
            >
              Verify your Account
            </Button>
            :
            null}
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:justify-between w-full">
          <Button
            type="button"
            variant="outline"
            onClick={onPrevious}
            className="md:w-[200px]"
          >
            Previous: Select Role
          </Button>
          <Button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="md:w-[200px] text-white"
            disabled={!formData.isVerified}
          >
            Create your Profile
          </Button>
        </div>
      </div>
    </div>
  )
} 