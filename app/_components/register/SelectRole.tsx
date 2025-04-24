import { Button } from "@/app/_components/Button"
import { RadioGroup, RadioGroupItem } from "@/app/_components/RadioGroup"
import { Label } from "@/app/_components/Label"
import { Building, Users } from "lucide-react"

type FormData = {
  role: string
}

interface SelectRoleProps {
  formData: FormData
  updateFormData: (data: Partial<FormData>) => void
  onNext: () => void
  onPrevious: () => void
}

export function SelectRole({ formData, updateFormData, onNext, onPrevious }: SelectRoleProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (formData.role) {
      onNext()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <RadioGroup
        value={formData.role}
        onValueChange={(value: string) => updateFormData({ role: value })}
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div>
          <RadioGroupItem
            value="property-owner"
            id="property-owner"
            className="peer sr-only"
          />
          <Label
            htmlFor="property-owner"
            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-muted peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
          >
            <Building className="mb-3 h-6 w-6" />
            <div className="space-y-1 text-center">
              <p className="text-sm font-medium leading-none">Property Owner</p>
              <p className="text-sm text-muted-foreground">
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
            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-muted peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
          >
            <Users className="mb-3 h-6 w-6" />
            <div className="space-y-1 text-center">
              <p className="text-sm font-medium leading-none">Buyer</p>
              <p className="text-sm text-muted-foreground">
                I want to buy properties from around the world through fractionalized asset
              </p>
            </div>
          </Label>
        </div>
      </RadioGroup>

      <div className="flex flex-col gap-2 md:flex-row md:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onPrevious}
          className="md:w-[200px]"
        >
          Previous: Create Profile
        </Button>
        <Button 
          type="submit"
          disabled={!formData.role}
          className="md:w-[200px]"
        >
          Next: KYC
        </Button>
      </div>
    </form>
  )
} 