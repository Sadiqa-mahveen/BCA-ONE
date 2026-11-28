import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Bell, CalendarClock, ClipboardList, GraduationCap, PartyPopper, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiGet } from "@/lib/api";
import type { ClassUpdate } from "@/lib/types";
import { CardSkeleton, Countdown, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { fmtDate, timeAgo } from "@/lib/format";

const CATEGORIES = [
  { value: "all", label: "All", icon: Bell },
  { value: "exam", label: "Exams", icon: CalendarClock },
  { value: "assignment", label: "Assignments", icon: ClipboardList },
  { value: "lecture", label: "Lectures", icon: GraduationCap },
  { value: "event", label: "Events", icon: PartyPopper },
];

const CATEGORY_ICON: Record<string, typeof Bell> = {
  exam: CalendarClock,
  assignment: ClipboardList,
  lecture: GraduationCap,
  event: PartyPopper,
};

const CATEGORY_COLOR: Record<string, string> = {
  exam: "bg-rose-500/15 text-rose-300",
  assignment: "bg-amber-500/15 text-amber-300",
  lecture: "bg-sky-500/15 text-sky-300",
  event: "bg-emerald-500/15 text-emerald-300",
};

export default function Updates() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "updates"],
    queryFn: () => apiGet<ClassUpdate[]>("/catalog/updates"),
  });

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((u) => {
      if (category !== "all" && u.category !== category) return false;
      if (q && !`${u.title} ${u.body} ${u.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, category, debounced]);

  return (
    <div>
      <PageHeader
        overline="Class Updates"
        title="Announcements, deadlines & lecture recaps"
        subtitle="The class noticeboard — exam schedules, assignment due dates with live countdowns, lecture summaries and campus events."
      />

      <div className="mb-6 grid gap-3 lg:grid-cols-[auto_1fr]">
        <Tabs value={category} onValueChange={(v: string) => setCategory(v)} data-testid="updates-category-tabs">
          <TabsList className="flex-wrap">
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c.value} value={c.value} data-testid={`updates-tab-${c.value}`}>
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search updates…"
            data-testid="search-updates-input"
            className="bg-[#0B0F17] pl-9"
            aria-label="Search updates"
          />
        </div>
      </div>

      {isLoading ? (
        <CardSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No updates here"
          hint="Nothing posted in this category yet — the noticeboard fills up fast during the semester."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="space-y-4"
          data-testid="updates-list"
        >
          {filtered.map((u) => {
            const Icon = CATEGORY_ICON[u.category] ?? Bell;
            const hasDue = !!u.due_at;
            return (
              <motion.div key={u.id} variants={fadeUpItem}>
                <Card className="border-slate-800 bg-[#111827] transition-[border-color] duration-200 hover:border-indigo-500/40">
                  <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start" data-testid={`update-card-${u.id}`}>
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${CATEGORY_COLOR[u.category] ?? "bg-primary/15"}`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={CATEGORY_COLOR[u.category] ?? "bg-primary/15"}>{u.category}</Badge>
                        {u.priority === "high" && (
                          <Badge className="animate-pulse bg-amber-500/15 text-amber-300" data-testid={`update-priority-${u.id}`}>
                            High priority
                          </Badge>
                        )}
                        {u.subject && <Badge variant="outline">{u.subject}</Badge>}
                      </div>
                      <h3 className="mt-2 font-heading text-lg font-semibold">{u.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{u.body}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {u.posted_by} · {fmtDate(u.posted_at)} · {timeAgo(u.posted_at)}
                      </p>
                    </div>
                    {hasDue && u.due_at && (
                      <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                        <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                          Due {fmtDate(u.due_at)}
                        </span>
                        <Countdown due={u.due_at} testid={`update-countdown-${u.id}`} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
