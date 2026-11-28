import * as React from "react";
import { cn } from "@/lib/utils";

// Simple Dropdown implementation

const DropdownContext = React.createContext<{ open: boolean; setOpen: (v: boolean) => void }>({
  open: false,
  setOpen: () => {},
});

export function DropdownMenu({ children }: any) {
  const [open, setOpen] = React.useState(false);
  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block text-left">{children}</div>
    </DropdownContext.Provider>
  );
}

export const DropdownMenuTrigger = ({ children }: any) => {
  const { setOpen, open } = React.useContext(DropdownContext);
  return (
    <div onClick={() => setOpen(!open)} className="cursor-pointer inline-block">
      {children}
    </div>
  );
};

export const DropdownMenuContent = ({ children, align = "center", className }: any) => {
  const { open } = React.useContext(DropdownContext);
  if (!open) return null;
  return (
    <div
      className={cn(
        "absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in zoom-in-95 mt-2",
        align === "start" ? "left-0" : align === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
        className
      )}
    >
      {children}
    </div>
  );
};

export const DropdownMenuItem = ({ children, onClick, ...props }: any) => (
  <div
    onClick={(e) => {
      onClick?.(e);
      // You can add logic to close menu here if needed
    }}
    className="relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
    {...props}
  >
    {children}
  </div>
);
