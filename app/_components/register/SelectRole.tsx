import { Button } from "@/app/_components/Button"
import { RadioGroup, RadioGroupItem } from "@/app/_components/RadioGroup"
import { Label } from "@/app/_components/Label"
import IconTelegram from "@/app/_assets/svg/IconTelegram"
import { useGlobalContext } from "@/app/_providers/stores"
import { postSelectRole } from "@/app/_services/auth"

type FormData = {
  role: string
  telegramId?: string
}

interface SelectRoleProps {
  formData: FormData
  updateFormData: (data: Partial<FormData>) => void
  onNext: () => void
  onPrevious: () => void
}

export function SelectRole({ formData, updateFormData, onNext, onPrevious }: SelectRoleProps) {
  const { state } = useGlobalContext();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (formData.role) {

      console.log(formData.role)
      postSelectRole({
        accessToken: state.token || "",
        role: formData.role === 'property-owner' ? 2 : 1
      })
      .then((res) => {
        console.log(res)
        onNext()
      })
      .catch((err) => {
        console.log(err)
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-[800px] mx-auto">
      {/* Telegram Connection Status */}
      <div className="flex items-center gap-3 py-2 px-6 bg-[#F7F9FB] rounded-xl mb-8">
        <div className="w-6 h-6">
          <IconTelegram />
        </div>
        <div className="flex flex-col">
          <span className="text-[#222222] font-semibold">Connected with Telegram</span>
          <span className="text-xs text-[#6D6D6D]">{formData.telegramId}</span>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-[#6D6D6D] text-base">Register as</p>
      </div>

      <RadioGroup
        value={formData.role}
        onValueChange={(value: string) => updateFormData({ role: value })}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12"
      >
        <div>
          <RadioGroupItem
            value="property-owner"
            id="property-owner"
            className="peer sr-only"
          />
          <Label
            htmlFor="property-owner"
            className="flex items-center gap-4 rounded-xl border border-[#E7E7E7] bg-white py-3 px-4 hover:bg-[#F7F9FB] peer-data-[state=checked]:border-[#222222] peer-data-[state=checked]:border-1 cursor-pointer transition-all h-full"
          >
            <div className="flex-shrink-0 mt-1">
              <div className={`w-5 h-5 rounded-full border ${formData.role === 'property-owner' ? 'border-[#00272C] bg-[#00272C]' : 'border-[#999999]'} flex items-center justify-center`}>
                {formData.role === 'property-owner' && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#222222] mb-1">Property Owner</p>
              <p className="text-xs text-[#6D6D6D]">
                I want to list my property and raise capital from global buyers
              </p>
            </div>
          </Label>
        </div>

        <div>
          <RadioGroupItem
            value="buyer"
            id="buyer"
            className="peer sr-only"
          />
          <Label
            htmlFor="buyer"
            className="flex items-center gap-4 rounded-xl border border-[#E7E7E7] bg-white py-3 px-4 hover:bg-[#F7F9FB] peer-data-[state=checked]:border-[#222222] peer-data-[state=checked]:border-1 cursor-pointer transition-all h-full"
          >
            <div className="flex-shrink-0 mt-1">
              <div className={`w-5 h-5 rounded-full border ${formData.role === 'buyer' ? 'border-[#00272C] bg-[#00272C]' : 'border-[#999999]'} flex items-center justify-center`}>
                {formData.role === 'buyer' && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#222222] mb-1">Buyer</p>
              <p className="text-xs text-[#6D6D6D]">
                I want to buy properties from around the world through fractionalized asset
              </p>
            </div>
          </Label>
        </div>
      </RadioGroup>

      <hr className="border-t border-[#D9DFDF]" />

      <div className="flex flex-col gap-2 md:flex-row md:justify-between mt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onPrevious}
          className="md:w-[200px]"
        >
          Previous: Create your Profile
        </Button>
        <Button 
          type="submit"
          disabled={!formData.role}
          className="md:w-[200px] bg-[#00272C] hover:bg-[#00272C]/90 text-white"
        >
          Next: KYC
        </Button>
      </div>
    </form>
  )
} 