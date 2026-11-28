import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Download, Eye, Search, Star, X } from "lucide-react";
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
import type { LibraryItem } from "@/lib/types";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CardSkeleton, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { motion } from "motion/react";

const KINDS = [
  { value: "all", label: "All types" },
  { value: "ebook", label: "E-Books" },
  { value: "notes", label: "Notes" },
  { value: "cheatsheet", label: "Cheat Sheets" },
  { value: "slides", label: "Slides" },
];

const KIND_LABEL: Record<string, string> = {
  ebook: "E-Book",
  notes: "Notes",
  cheatsheet: "Cheat Sheet",
  slides: "Slides",
};

const KIND_COLOR: Record<string, string> = {
  ebook: "bg-indigo-500/15 text-indigo-300",
  notes: "bg-sky-500/15 text-sky-300",
  cheatsheet: "bg-amber-500/15 text-amber-300",
  slides: "bg-emerald-500/15 text-emerald-300",
};

export default function Library() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [debounced, setDebounced] = useState(search);
  const [semester, setSemester] = useState(params.get("semester") ?? "all");
  const [subject, setSubject] = useState(params.get("subject") ?? "all");
  const [kind, setKind] = useState("all");

  // Debounce the search box so typing feels instant but filtering stays cheap.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "library"],
    queryFn: () => apiGet<LibraryItem[]>("/catalog/library"),
  });

  const subjects = useMemo(() => [...new Set((data ?? []).map((d) => d.subject))].sort(), [data]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((item) => {
      if (semester !== "all" && item.semester !== Number(semester)) return false;
      if (subject !== "all" && item.subject !== subject) return false;
      if (kind !== "all" && item.kind !== kind) return false;
      if (q && !`${item.title} ${item.subject} ${item.author} ${item.description}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [data, debounced, semester, subject, kind]);

  const hasFilters = debounced || semester !== "all" || subject !== "all" || kind !== "all";
  const clearFilters = () => {
    setSearch("");
    setSemester("all");
    setSubject("all");
    setKind("all");
  };

  return (
    <div>
      <PageHeader
        overline="Digital Library"
        title="Read. Revise. Repeat."
        subtitle="E-books, subject notes, cheat sheets and verified slides — curated for every BCA semester. Save anything to your study desk with the bookmark."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="library-filters">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, authors…"
            data-testid="search-library-input"
            className="bg-[#0B0F17] pl-9"
            aria-label="Search library"
          />
        </div>
        <div className="grid gap-1.5">
          <Label className="sr-only">Semester</Label>
          <Select value={semester} onValueChange={(v: string) => setSemester(v)}>
            <SelectTrigger data-testid="library-semester-filter">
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
            <SelectTrigger data-testid="library-subject-filter">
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
          <Label className="sr-only">Type</Label>
          <Select value={kind} onValueChange={(v: string) => setKind(v)}>
            <SelectTrigger data-testid="library-kind-filter">
              <SelectValue>{KINDS.find((k) => k.value === kind)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {KINDS.map((k) => (
                <SelectItem key={k.value} value={k.value}>
                  {k.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <span data-testid="library-result-count">
          {isLoading ? "Loading materials…" : `${filtered.length} material${filtered.length === 1 ? "" : "s"}`}
        </span>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="library-clear-filters">
            <X className="size-3.5" /> Clear filters
          </Button>
        )}
      </div>

      {isLoading ? (
        <CardSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No materials match"
          hint="Try a different keyword or loosen the filters — new material is added every week."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          data-testid="library-grid"
        >
          {filtered.map((item) => (
            <motion.div key={item.id} variants={fadeUpItem}>
              <Card className="group flex h-full flex-col border-slate-800 bg-[#111827] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10">
                <CardContent className="flex flex-1 flex-col gap-3 p-5" data-testid={`library-card-${item.id}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className={KIND_COLOR[item.kind] ?? "bg-primary/15 text-primary-foreground"}>
                        {KIND_LABEL[item.kind] ?? item.kind}
                      </Badge>
                      {item.verified && (
                        <Badge className="bg-emerald-500/15 text-emerald-300" data-testid="library-verified-badge">
                          Verified
                        </Badge>
                      )}
                    </div>
                    <BookmarkButton
                      itemId={item.id}
                      itemType="library"
                      title={item.title}
                      subtitle={`${item.subject} · Sem ${item.semester}`}
                      testid={`library-bookmark-${item.id}`}
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold leading-snug">{item.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.subject} · Semester {item.semester}
                    </p>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                      <Star className="size-3 fill-amber-400" /> {item.rating.toFixed(1)}
                    </span>
                    <Dialog>
                      <DialogTrigger
                        render={
                          <Button variant="outline" size="xs" data-testid={`library-preview-${item.id}`}>
                            <Eye className="size-3.5" /> Preview
                          </Button>
                        }
                      />
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>{item.title}</DialogTitle>
                          <DialogDescription>
                            {item.subject} · Semester {item.semester}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 text-sm">
                          <p className="leading-relaxed text-muted-foreground">{item.description}</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="rounded-lg bg-secondary/60 p-3">
                              <p className="text-muted-foreground">Author</p>
                              <p className="mt-0.5 font-medium">{item.author || "BCA CHAMPS Faculty"}</p>
                            </div>
                            <div className="rounded-lg bg-secondary/60 p-3">
                              <p className="text-muted-foreground">Format</p>
                              <p className="mt-0.5 font-medium">
                                {item.format} · {item.pages} pages
                              </p>
                            </div>
                          </div>
                          <Button
                            className="w-full"
                            data-testid={`library-download-${item.id}`}
                            onClick={() => toast.success("Download started (demo copy)")}
                          >
                            <Download className="size-4" /> Download PDF
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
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
