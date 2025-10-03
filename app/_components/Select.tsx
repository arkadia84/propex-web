"use client"
import * as React from 'react';
import { cn } from '@/app/_libs/utils';
import { IoIosArrowDown } from 'react-icons/io';

export type SelectOption = {
  value: string | number;
  label: string;
  disabled?: boolean;
};

export interface SelectProps {
  options: SelectOption[];
  value?: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  error?: string;
  className?: string;
  classNameSelect?: string;
  disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  error,
  className = '',
  classNameSelect = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className={cn('w-full', className, disabled ? 'opacity-60 pointer-events-none cursor-not-allowed' : '')} ref={dropdownRef}>
      <div
        className={cn(
          'flex items-center justify-between px-3 py-2 border rounded-lg cursor-pointer bg-white',
          error ? 'border-red-500' : 'border-input',
          classNameSelect,
          disabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''
        )}
        onClick={disabled ? undefined : () => setIsOpen(!isOpen)}
        aria-disabled={disabled}
      >
        <span className={cn(!selectedOption ? 'text-[#D9D9D9]' : 'text-gray-900', 'whitespace-nowrap')}>{selectedOption ? selectedOption.label : placeholder}</span>
        <IoIosArrowDown className={cn('transition-transform', isOpen ? 'rotate-180' : '')} />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      {isOpen && !disabled && (
        <div className="absolute left-0 z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="max-h-60 overflow-y-auto">
            {options.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No options found</div>
            ) : (
              options.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    'px-4 py-2 cursor-pointer hover:bg-gray-50',
                    value === option.value ? 'bg-gray-50 text-[#00272C]' : '',
                    option.disabled ? 'text-gray-400 cursor-not-allowed bg-gray-50 hover:bg-gray-50' : ''
                  )}
                  onClick={() => {
                    if (!option.disabled && !disabled) {
                      onChange(option.value);
                      setIsOpen(false);
                    }
                  }}
                  aria-disabled={option.disabled || disabled}
                >
                  {option.label}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Select;