import * as React from "react";
import { cn } from "@/lib/utils";

// A simplified Dialog implementation that uses native HTML modal overlay.

interface DialogProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Dialog({ children, open, onOpenChange }: DialogProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const controlledOpen = open !== undefined ? open : isOpen;
  const handleOpenChange = onOpenChange || setIsOpen;

  return (
    <div className="relative inline-block">
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            open: controlledOpen,
            onOpenChange: handleOpenChange,
          });
        }
        return child;
      })}
    </div>
  );
}

export const DialogTrigger = ({ children, open, onOpenChange }: any) => (
  <div onClick={() => onOpenChange?.(!open)} className="inline-block">
    {children}
  </div>
);

export const DialogContent = ({ children, open, onOpenChange, className }: any) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={() => onOpenChange?.(false)} />
      <div className={cn("relative z-50 w-full max-w-lg rounded-xl border bg-card p-6 shadow-lg animate-in fade-in zoom-in-95", className)}>
        <button
          onClick={() => onOpenChange?.(false)}
          className="absolute right-4 top-4 text-muted-foreground hover:text-white"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
};

export const DialogHeader = ({ children, className }: any) => (
  <div className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)}>
    {children}
  </div>
);

export const DialogTitle = ({ children, className }: any) => (
  <h2 className={cn("text-lg font-semibold leading-none tracking-tight", className)}>
    {children}
  </h2>
);

export const DialogDescription = ({ children, className }: any) => (
  <p className={cn("text-sm text-muted-foreground", className)}>{children}</p>
);
