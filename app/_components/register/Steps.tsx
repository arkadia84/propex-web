import { RegisterStep } from "@/app/_constants/register"
import { CheckIcon } from "../Icons"

interface StepsProps {
  steps: RegisterStep[]
}

export function Steps({ steps }: StepsProps) {
  return (
    <div className="space-y-4 bg-white rounded-xl p-6 border border-border">
      {steps.map((step, index) => (
        <div key={step.name} className="relative">
          <div className={`
            flex items-center gap-3 py-2
            ${step.status === "current" ? "text-primary" : ""}
          `}>
            <div className="relative">
              <div className={`
                flex h-6 w-6 items-center justify-center rounded-full shrink-0 text-xs
                ${step.status === "complete" ? "bg-accent text-foreground" : ""}
                ${step.status === "current" ? "bg-primary text-white font-semibold" : ""}
                ${step.status === "upcoming" ? "bg-background-200 text-secondary" : ""}
              `}>
                {step.status === "complete" ? (
                  <CheckIcon className="h-4 w-4" />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>
              {/* Vertical line */}
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-full -translate-x-1/2 w-[2px] h-8 bg-border" />
              )}
            </div>
            <div className="flex flex-col">
              <span className={`
                text-sm
                ${step.status === "complete" ? "text-foreground" : ""}
                ${step.status === "current" ? "text-foreground font-semibold" : ""}
                ${step.status === "upcoming" ? "text-foreground" : ""}
              `}>
                {step.name}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
} 
