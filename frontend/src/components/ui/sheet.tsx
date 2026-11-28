import * as React from "react";
import { cn } from "@/lib/utils";

const SheetContext = React.createContext<{ open: boolean; setOpen: (v: boolean) => void }>({
  open: false,
  setOpen: () => {},
});

export function Sheet({ open, onOpenChange, children }: any) {
  const [isOpen, setIsOpen] = React.useState(false);
  const active = open !== undefined ? open : isOpen;
  const setActive = onOpenChange || setIsOpen;

  return (
    <SheetContext.Provider value={{ open: active, setOpen: setActive }}>
      {children}
    </SheetContext.Provider>
  );
}

export const SheetTrigger = ({ children, render }: any) => {
  const { setOpen } = React.useContext(SheetContext);
  return (
    <div onClick={() => setOpen(true)} className="inline-block">
      {render || children}
    </div>
  );
};

export const SheetContent = ({ children, side = "left", className }: any) => {
  const { open, setOpen } = React.useContext(SheetContext);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div
        className={cn(
          "relative z-50 flex h-full w-3/4 flex-col gap-4 bg-background p-6 shadow-lg transition-transform animate-in slide-in-from-left",
          side === "right" && "ml-auto slide-in-from-right",
          className
        )}
      >
        <button onClick={() => setOpen(false)} className="absolute right-4 top-4 text-muted-foreground hover:text-white">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
};

export const SheetTitle = ({ children, className }: any) => (
  <h2 className={cn("text-lg font-semibold text-foreground", className)}>{children}</h2>
);
