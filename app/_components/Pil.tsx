import { cn } from "../_libs/utils";

export function Pil({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: string;
  className?: string;
}) {
  const variants = {
    default: "bg-background-200",
    danger: "bg-[#FFE7CD] text-[#EF6915]",
    primary: "bg-[#E6ECED] text-[#00272C]",
  } as const;

  return (
    <div
      className={cn(
        "h-4.5 w-fit flex items-center justify-center rounded-full px-1 text-[10px] font-bold",
        variants[variant as keyof typeof variants],
        className
      )}
    >
      {children}
    </div>
  );
}
