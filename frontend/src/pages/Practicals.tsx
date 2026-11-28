import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ChevronDown, FlaskConical, Search, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiGet } from "@/lib/api";
import type { LabResource } from "@/lib/types";
import { CodeBlock, CardSkeleton, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { cn } from "@/lib/utils";

const KIND_TABS = [
  { value: "all", label: "Everything" },
  { value: "manual", label: "Lab Manuals" },
  { value: "practical", label: "Practicals" },
  { value: "viva", label: "Viva Q&A" },
];

const KIND_COLOR: Record<string, string> = {
  manual: "bg-sky-500/15 text-sky-300",
  practical: "bg-indigo-500/15 text-indigo-300",
  viva: "bg-amber-500/15 text-amber-300",
};

function VivaAccordion({ resource }: { resource: LabResource }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-2" data-testid={`viva-list-${resource.id}`}>
      {resource.questions.map((qa, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B0F17]">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              data-testid={`viva-toggle-${resource.id}-${i}`}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium transition-colors duration-200 hover:bg-white/5"
            >
              <span>
                <span className="mr-2 font-mono text-xs text-amber-400">Q{i + 1}</span>
                {qa.q}
              </span>
              <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", isOpen && "rotate-180")} />
            </button>
            {isOpen && (
              <p className="border-t border-slate-800 px-4 py-3 text-sm leading-relaxed text-slate-300" data-testid={`viva-answer-${resource.id}-${i}`}>
                {qa.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Practicals() {
  const [kind, setKind] = useState("all");
  const [subject, setSubject] = useState("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "lab"],
    queryFn: () => apiGet<LabResource[]>("/catalog/lab"),
  });

  const subjects = useMemo(() => [...new Set((data ?? []).map((d) => d.subject))].sort(), [data]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((r) => {
      if (kind !== "all" && r.kind !== kind) return false;
      if (subject !== "all" && r.subject !== subject) return false;
      if (q && !`${r.title} ${r.subject} ${r.explanation}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, kind, subject, debounced]);

  return (
    <div>
      <PageHeader
        overline="Lab & Practical Resources"
        title="Practical files, programs & viva prep"
        subtitle="Lab manuals, runnable practical programs with outputs and explanations, plus high-yield viva questions with model answers."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <Tabs value={kind} onValueChange={(v: string) => setKind(v)} data-testid="lab-kind-tabs">
            <TabsList className="flex-wrap">
              {KIND_TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value} data-testid={`lab-kind-tab-${t.value}`}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="grid gap-1.5">
          <Label className="sr-only">Subject</Label>
          <Select value={subject} onValueChange={(v: string) => setSubject(v)}>
            <SelectTrigger data-testid="lab-subject-filter">
              <SelectValue>{subject === "all" ? "All subjects" : subject}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All subjects</SelectItem>
              {subjects.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search practicals…"
            data-testid="search-lab-input"
            className="bg-[#0B0F17] pl-9"
            aria-label="Search lab resources"
          />
        </div>
      </div>

      {isLoading ? (
        <CardSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="Nothing in the lab bench"
          hint="Try another subject or kind — manuals, practicals and viva sets are all here."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="space-y-6"
          data-testid="lab-grid"
        >
          {filtered.map((r) => (
            <motion.div key={r.id} variants={fadeUpItem}>
              <Card className="border-slate-800 bg-[#111827]">
                <CardContent className="space-y-4 p-6" data-testid={`lab-card-${r.id}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={KIND_COLOR[r.kind] ?? "bg-primary/15"}>
                      {r.kind === "viva" ? "Viva Voce" : r.kind === "manual" ? "Lab Manual" : "Practical"}
                    </Badge>
                    <Badge variant="outline">{r.subject}</Badge>
                    <Badge variant="outline">Sem {r.semester}</Badge>
                    {r.kind === "viva" && (
                      <Badge className="bg-emerald-500/15 text-emerald-300">{r.questions.length} questions</Badge>
                    )}
                  </div>
                  <h3 className="font-heading text-lg font-semibold">{r.title}</h3>

                  {r.explanation && r.kind !== "viva" && (
                    <p className="text-sm leading-relaxed text-muted-foreground">{r.explanation}</p>
                  )}

                  {r.code && (
                    <CodeBlock
                      code={r.code}
                      title={`${r.title}`}
                      blockTestid={`lab-code-${r.id}`}
                      copyTestid={`lab-copy-${r.id}`}
                    />
                  )}

                  {r.output && (
                    <div className="overflow-hidden rounded-xl border border-slate-800">
                      <div className="border-b border-slate-800 bg-secondary/50 px-3 py-1.5">
                        <span className="flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                          <Terminal className="size-3" /> Output
                        </span>
                      </div>
                      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-emerald-200" data-testid={`lab-output-${r.id}`}>
                        {r.output}
                      </pre>
                    </div>
                  )}

                  {r.kind === "viva" && r.questions.length > 0 && (
                    <div>
                      {r.explanation && <p className="mb-3 text-sm text-muted-foreground">{r.explanation}</p>}
                      <VivaAccordion resource={r} />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
