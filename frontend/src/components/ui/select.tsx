import * as React from "react";
import { cn } from "@/lib/utils";

// A simplified Select implementation that uses native HTML <select> for reliability.

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  onValueChange?: (value: string) => void;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, onValueChange, onChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onChange?.(e);
      onValueChange?.(e.target.value);
    };

    return (
      <div className="relative">
        <select
          ref={ref}
          onChange={handleChange}
          className={cn(
            "flex h-9 w-full appearance-none items-center justify-between rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          ▼
        </span>
      </div>
    );
  }
);
Select.displayName = "Select";

// These dummy components allow the original code's JSX structure to still compile.
export const SelectTrigger = ({ children, className }: { children?: React.ReactNode; className?: string }) => (
  <>{children}</>
);

export const SelectValue = ({ children, placeholder }: { children?: React.ReactNode; placeholder?: string }) => {
  // Just render the placeholder text or value
  return <>{children || placeholder}</>;
};

export const SelectContent = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);

export const SelectItem = ({ value, children, ...props }: React.OptionHTMLAttributes<HTMLOptionElement>) => (
  <option value={value} {...props}>
    {children}
  </option>
);
