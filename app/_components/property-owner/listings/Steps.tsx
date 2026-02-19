import { CheckIcon } from "../../Icons";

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
    <div className="space-y-4 bg-white rounded-xl p-6 border border-border min-w-fit">
      {steps.map((step, index) => {
        const content = (
          <div key={step.name} className="relative">
            <div className={
              `flex items-center gap-3 py-2 ${step.status === "current" ? "text-primary" : ""}`
            }>
              <div className="relative">
                <div className={
                  `flex h-6 w-6 items-center justify-center rounded-full shrink-0 text-xs
                  ${step.status === "complete" ? "bg-accent text-secondary" : ""}
                  ${step.status === "current" ? "bg-primary text-white font-semibold" : ""}
                  ${step.status === "upcoming" ? "bg-background-200 text-secondary" : ""}`
                }>
                  {step.status === "complete" ? (
                    <CheckIcon className="h-4 w-4 text-secondary" />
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
                <span className={
                  `text-sm
                  ${step.status === "complete" ? "text-foreground" : ""}
                  ${step.status === "current" ? "text-foreground font-semibold" : ""}
                  ${step.status === "upcoming" ? "text-foreground" : ""}`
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
