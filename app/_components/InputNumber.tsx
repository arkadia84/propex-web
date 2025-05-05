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
      // Only allow numbers
      if (/^\d*$/.test(val)) {
        let num: string | number = val === '' ? '' : Number(val);
        if (val !== '' && typeof num === 'number') {
          if (min !== undefined && num < min) num = min;
          if (max !== undefined && num > max) num = max;
        }
        if (onChange) {
          // Create a synthetic event with correct target.name and value
          const event = {
            ...e,
            target: {
              ...e.target,
              name: name,
              value: num === '' ? '' : String(num),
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
        inputMode="numeric"
        pattern="[0-9]*"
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