import * as React from 'react';
import { cn } from '@/app/_libs/utils';

export type InputNumberProps = React.InputHTMLAttributes<HTMLInputElement> & {
  min?: number;
  max?: number;
};

const InputNumber = React.forwardRef<HTMLInputElement, InputNumberProps>(
  ({ className, min, max, onChange, value, name, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      // Allow numbers, commas, and a single decimal point
      if (/^[0-9,]*\.?[0-9]*$/.test(val)) {
        let numStr = val;
        if (min !== undefined || max !== undefined) {
          // Remove commas for min/max check
          const num = Number(val.replace(/,/g, ''));
          if (val !== '' && !isNaN(num)) {
            if (min !== undefined && num < min) numStr = String(min);
            if (max !== undefined && num > max) numStr = String(max);
          }
        }
        if (onChange) {
          // Create a synthetic event with correct target.name and value
          const event = {
            ...e,
            target: {
              ...e.target,
              name: name,
              value: numStr,
            },
          };
          onChange(event as React.ChangeEvent<HTMLInputElement>);
        }
      }
    };
    return (
      <input
        name={name}
        type="text"
        inputMode="decimal"
        pattern="[0-9,]*\.?[0-9]*"
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        value={value ?? ""}
        min={min}
        max={max}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
InputNumber.displayName = 'InputNumber';

export { InputNumber }; 