import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Code2, Search, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiGet } from "@/lib/api";
import type { CodeExample } from "@/lib/types";
import { CodeBlock, CardSkeleton, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { cn } from "@/lib/utils";

const LANGUAGES = ["all", "C", "C++", "Java", "Python", "JavaScript", "SQL"];

const LANG_COLOR: Record<string, string> = {
  C: "bg-sky-500/15 text-sky-300",
  "C++": "bg-violet-500/15 text-violet-300",
  Java: "bg-amber-500/15 text-amber-300",
  Python: "bg-emerald-500/15 text-emerald-300",
  JavaScript: "bg-pink-500/15 text-pink-300",
  SQL: "bg-cyan-500/15 text-cyan-300",
};

const DIFF_COLOR: Record<string, string> = {
  beginner: "bg-emerald-500/15 text-emerald-300",
  intermediate: "bg-amber-500/15 text-amber-300",
  advanced: "bg-rose-500/15 text-rose-300",
};

export default function CodeHub() {
  const [language, setLanguage] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "code"],
    queryFn: () => apiGet<CodeExample[]>("/catalog/code"),
  });

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((c) => {
      if (language !== "all" && c.language !== language) return false;
      if (difficulty !== "all" && c.difficulty !== difficulty) return false;
      if (q && !`${c.title} ${c.explanation} ${c.tags.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, language, difficulty, debounced]);

  return (
    <div>
      <PageHeader
        overline="Code Hub"
        title="Programming examples you can steal"
        subtitle="Hand-picked snippets across C, C++, Java, Python, JavaScript and SQL — copy, run, understand."
      />

      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap gap-2" data-testid="code-language-chips">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              data-testid={`code-language-chip-${lang}`}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200",
                language === lang
                  ? "border-indigo-500/60 bg-indigo-500/15 text-white"
                  : "border-slate-700 text-muted-foreground hover:border-indigo-500/40 hover:text-white",
              )}
            >
              {lang === "all" ? "All languages" : lang}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search examples, tags…"
              data-testid="search-code-input"
              className="bg-[#0B0F17] pl-9"
              aria-label="Search code examples"
            />
          </div>
          <div className="grid gap-1.5">
            <Label className="sr-only">Difficulty</Label>
            <Select value={difficulty} onValueChange={(v: string) => setDifficulty(v)}>
              <SelectTrigger data-testid="code-difficulty-filter">
                <SelectValue>{difficulty === "all" ? "All difficulties" : difficulty}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All difficulties</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <CardSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No snippets match"
          hint="Try another language or keyword — the hub grows every week."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
          data-testid="code-grid"
        >
          {filtered.map((c) => (
            <motion.div key={c.id} variants={fadeUpItem} className="h-full">
              <Card className="flex h-full flex-col border-slate-800 bg-[#111827] transition-[border-color,box-shadow] duration-200 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10">
                <CardContent className="flex flex-1 flex-col gap-3 p-5" data-testid={`code-card-${c.id}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className={LANG_COLOR[c.language] ?? "bg-primary/15"}>{c.language}</Badge>
                      <Badge variant="outline" className="capitalize">{c.difficulty}</Badge>
                    </div>
                    <span className="text-[11px] text-muted-foreground">#{c.id.slice(0, 6)}</span>
                  </div>
                  <h3 className="font-heading text-base font-semibold">{c.title}</h3>
                  <CodeBlock code={c.code} blockTestid={`code-block-${c.id}`} copyTestid={`copy-code-btn-${c.id}`} />
                  <p className="text-xs leading-relaxed text-muted-foreground">{c.explanation}</p>
                  {c.tags.length > 0 && (
                    <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                      <Tags className="size-3 text-muted-foreground" />
                      {c.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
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
