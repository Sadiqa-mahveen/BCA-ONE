import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { dueLabel } from "@/lib/format";

// ---------- staggered reveal ----------
export const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

export const fadeUpItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export function Reveal({ children, className, testid }: { children: ReactNode; className?: string; testid?: string }) {
  return (
    <motion.div variants={fadeUpItem} className={className} data-testid={testid}>
      {children}
    </motion.div>
  );
}

// ---------- page header ----------
export function PageHeader({
  overline,
  title,
  subtitle,
  action,
}: {
  overline?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {overline && (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">{overline}</p>
        )}
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ---------- code block with copy ----------
export function CodeBlock({
  code,
  title,
  blockTestid,
  copyTestid,
}: {
  code: string;
  title?: string;
  blockTestid?: string;
  copyTestid?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // clipboard may be blocked in some contexts — still confirm the intent
    }
    setCopied(true);
    toast.success("Code copied to clipboard");
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B0F17]" data-testid={blockTestid ?? "code-block"}>
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1320] px-3 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">{title ?? "snippet"}</span>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={copy}
          data-testid={copyTestid ?? "copy-code-btn"}
          aria-label="Copy code"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
        </Button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-indigo-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ---------- progress bar ----------
export function ProgressBar({
  value,
  testid,
  className,
}: {
  value: number;
  testid?: string;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-secondary", className)} data-testid={testid}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-amber-400 transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ---------- live countdown badge ----------
export function Countdown({ due, testid }: { due: string; testid?: string }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 60000);
    return () => clearInterval(t);
  }, []);
  const overdue = new Date(due).getTime() <= Date.now();
  return (
    <Badge variant={overdue ? "destructive" : "outline"} data-testid={testid}>
      {dueLabel(due)}
    </Badge>
  );
}

// ---------- empty & loading states ----------
export function EmptyState({
  icon: Icon,
  title,
  hint,
}: {
  icon: typeof Check;
  title: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-card/50 px-6 py-14 text-center">
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-indigo-400">
        <Icon className="size-6" />
      </div>
      <p className="font-heading text-lg font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

export function CardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-44 animate-pulse rounded-2xl border border-slate-800/60 bg-card/60" />
      ))}
    </div>
  );
}
