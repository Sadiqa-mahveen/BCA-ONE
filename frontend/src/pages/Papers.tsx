import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Download, FileText, ListChecks, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiGet } from "@/lib/api";
import type { PyqPaper } from "@/lib/types";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CardSkeleton, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";

const DIFFICULTY: Record<string, string> = {
  easy: "bg-emerald-500/15 text-emerald-300",
  moderate: "bg-amber-500/15 text-amber-300",
  hard: "bg-rose-500/15 text-rose-300",
};

export default function Papers() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [semester, setSemester] = useState(params.get("semester") ?? "all");
  const [subject, setSubject] = useState(params.get("subject") ?? "all");
  const [year, setYear] = useState("all");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "pyq"],
    queryFn: () => apiGet<PyqPaper[]>("/catalog/pyq"),
  });

  const subjects = useMemo(() => [...new Set((data ?? []).map((d) => d.subject))].sort(), [data]);
  const years = useMemo(
    () => [...new Set((data ?? []).map((d) => d.year))].sort((a, b) => b - a),
    [data],
  );

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((p) => {
      if (semester !== "all" && p.semester !== Number(semester)) return false;
      if (subject !== "all" && p.subject !== subject) return false;
      if (year !== "all" && p.year !== Number(year)) return false;
      if (q && !`${p.title} ${p.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, debounced, semester, subject, year]);

  const hasFilters = debounced || semester !== "all" || subject !== "all" || year !== "all";

  return (
    <div>
      <PageHeader
        overline="Question Paper Vault"
        title="Previous Year Papers, semester-wise"
        subtitle="Know the paper before you sit it — real questions, difficulty tags and solved editions where available."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="pyq-filters">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject or title…"
            data-testid="search-papers-input"
            className="bg-[#0B0F17] pl-9"
            aria-label="Search papers"
          />
        </div>
        <div className="grid gap-1.5">
          <Label className="sr-only">Semester</Label>
          <Select value={semester} onValueChange={(v: string) => setSemester(v)}>
            <SelectTrigger data-testid="pyq-semester-filter">
              <SelectValue>{semester === "all" ? "All semesters" : `Semester ${semester}`}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All semesters</SelectItem>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  Semester {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label className="sr-only">Subject</Label>
          <Select value={subject} onValueChange={(v: string) => setSubject(v)}>
            <SelectTrigger data-testid="pyq-subject-filter">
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
        <div className="grid gap-1.5">
          <Label className="sr-only">Year</Label>
          <Select value={year} onValueChange={(v: string) => setYear(v)}>
            <SelectTrigger data-testid="pyq-year-filter">
              <SelectValue>{year === "all" ? "All years" : year}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All years</SelectItem>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-4 text-sm text-muted-foreground" data-testid="pyq-result-count">
        {isLoading ? "Loading papers…" : `${filtered.length} paper${filtered.length === 1 ? "" : "s"}`}
      </div>

      {isLoading ? (
        <CardSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No papers match"
          hint="Loosen the filters — papers from more years and subjects land every season."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          data-testid="pyq-grid"
        >
          {filtered.map((p) => (
            <motion.div key={p.id} variants={fadeUpItem}>
              <Card className="flex h-full flex-col border-slate-800 bg-[#111827] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10">
                <CardContent className="flex flex-1 flex-col gap-3 p-5" data-testid={`pyq-card-${p.id}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">Sem {p.semester}</Badge>
                      <Badge variant="outline">{p.year}</Badge>
                      <Badge variant="outline">{p.session}</Badge>
                    </div>
                    <BookmarkButton
                      itemId={p.id}
                      itemType="pyq"
                      title={p.title}
                      subtitle={`${p.subject} · ${p.year}`}
                      testid={`pyq-bookmark-${p.id}`}
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold leading-snug">{p.subject}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{p.title}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className={DIFFICULTY[p.difficulty] ?? "bg-secondary"} data-testid={`pyq-difficulty-${p.id}`}>
                      {p.difficulty}
                    </Badge>
                    {p.has_solution ? (
                      <Badge className="bg-emerald-500/15 text-emerald-300">Solutions available</Badge>
                    ) : (
                      <Badge variant="secondary">No solutions yet</Badge>
                    )}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="text-xs text-muted-foreground">{p.downloads} downloads</span>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger
                          render={
                            <Button variant="outline" size="xs" data-testid={`pyq-view-questions-${p.id}`}>
                              <ListChecks className="size-3.5" /> Questions
                            </Button>
                          }
                        />
                        <DialogContent className="max-w-xl">
                          <DialogHeader>
                            <DialogTitle>{p.subject} — {p.year}</DialogTitle>
                            <DialogDescription>
                              {p.session} {p.year} · Semester {p.semester} · {p.difficulty}
                            </DialogDescription>
                          </DialogHeader>
                          <ol className="list-decimal space-y-3 pl-5 text-sm" data-testid={`pyq-questions-${p.id}`}>
                            {p.questions.map((q, i) => (
                              <li key={i} className="leading-relaxed text-slate-200">
                                {q}
                              </li>
                            ))}
                          </ol>
                        </DialogContent>
                      </Dialog>
                      <Button
                        size="xs"
                        data-testid={`pyq-download-${p.id}`}
                        onClick={() => toast.success("Paper download started (demo copy)")}
                      >
                        <Download className="size-3.5" /> PDF
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
