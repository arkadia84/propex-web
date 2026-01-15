import { cn } from "@/app/_libs/utils";

export function PrimaryButton({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "rounded-xl text-sm px-9 font-openSans-semibold transition-all h-12 duration-300 bg-tertiary text-primary hover:bg-tertiary/80 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "rounded-xl text-sm px-9 font-openSans-semibold transition-all h-12 duration-300 bg-primary text-white hover:bg-primary/80 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </button>
  );
}

export function OutlineButton({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "cursor-pointer px-9 rounded-xl font-openSans-semibold h-12 text-base border border-primary transition-all duration-300 bg-white text-black hover:bg-primary hover:text-white",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function OutlineButtonSecondary({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "cursor-pointer px-9 rounded-xl font-openSans-semibold h-12 text-base border border-white transition-all duration-300 bg-primary text-white hover:bg-white hover:text-primary",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function TertiaryButton({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "cursor-pointer px-9 rounded-xl font-openSans-semibold h-12 text-base transition-all duration-300 bg-white text-primary hover:bg-white/70",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
