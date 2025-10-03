import { Check } from "lucide-react"

export interface Step {
  id: number;
  name: string;
  status: "complete" | "current" | "upcoming";
}

interface StepsProps {
  steps: Step[];
  onStepClick?: (index: number) => void;
}

export function Steps({ steps, onStepClick }: StepsProps) {
  return (
    <div className="space-y-4 bg-white rounded-xl p-6 border border-[#D9DFDF] min-w-fit">
      {steps.map((step, index) => {
        const content = (
          <div key={step.name} className="relative">
            <div className={
              `flex items-center gap-3 py-2 ${step.status === "current" ? "text-[#00272C]" : ""}`
            }>
              <div className="relative">
                <div className={
                  `flex h-6 w-6 items-center justify-center rounded-full shrink-0 text-xs
                  ${step.status === "complete" ? "bg-[#D9DFDF] text-white" : ""}
                  ${step.status === "current" ? "bg-[#00272C] text-white font-semibold" : ""}
                  ${step.status === "upcoming" ? "bg-[#F7F9FB] text-[#6D6D6D]" : ""}`
                }>
                  {step.status === "complete" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span>{step.id}</span>
                  )}
                </div>
                {/* Vertical line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-1/2 top-full -translate-x-1/2 w-[2px] h-8 bg-[#D9DFDF]" />
                )}
              </div>
              <div className="flex flex-col">
                <span className={
                  `text-sm
                  ${step.status === "complete" ? "text-[#00272C]" : ""}
                  ${step.status === "current" ? "text-[#00272C] font-medium" : ""}
                  ${step.status === "upcoming" ? "text-[#6D6D6D]" : ""}`
                }>
                  {step.name}
                </span>
              </div>
            </div>
          </div>
        );
        if (onStepClick) {
          return (
            <button
              key={step.name}
              type="button"
              className="w-full text-left focus:outline-none cursor-pointer"
              onClick={() => onStepClick(index)}
            >
              {content}
            </button>
          );
        }
        return content;
      })}
    </div>
  )
} 
