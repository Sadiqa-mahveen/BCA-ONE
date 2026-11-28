import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Camera,
  ClipboardList,
  Code2,
  FileText,
  FlaskConical,
  GraduationCap,
  MessageSquare,
  Search,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiGet } from "@/lib/api";
import type { ClassUpdate, LearningPath, LibraryItem, PyqPaper } from "@/lib/types";
import { Countdown, ProgressBar, fadeUpItem, staggerContainer } from "@/components/shared";
import { timeAgo } from "@/lib/format";

const HERO_IMG =
  "https://images.unsplash.com/photo-1534665482403-a909d0d97c67?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwyfHxjb21wdXRlciUyMHNjaWVuY2UlMjBzdHVkZW50JTIwcHJvZ3JhbW1pbmclMjBsYXB0b3B8ZW58MHx8fHwxNzk1NzA0MDA3fDA&ixlib=rb-4.1.0&q=85";
const COMMUNITY_IMG =
  "https://images.unsplash.com/photo-1782388713336-fcb8aa6db8f0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwxfHxjYW1wdXMlMjB0ZWNoJTIwaGFja2F0aG9uJTIwY29kaW5nJTIwZXZlbnR8ZW58MHx8fHwxNzk1NzA0MDA3fDA&ixlib=rb-4.1.0&q=85";

const FEATURES = [
  { to: "/library", icon: BookOpen, color: "#818CF8", title: "Digital Library", desc: "E-books, notes, cheat sheets and verified slides for every subject.", testid: "home-feature-library" },
  { to: "/papers", icon: FileText, color: "#F59E0B", title: "PYQ Papers", desc: "Semester-wise previous papers with questions, solutions and difficulty tags.", testid: "home-feature-pyq" },
  { to: "/syllabus", icon: GraduationCap, color: "#38BDF8", title: "Full Syllabus", desc: "All six semesters, unit by unit, with books and quick jumps to notes.", testid: "home-feature-syllabus" },
  { to: "/paths", icon: Terminal, color: "#34D399", title: "Learning Paths", desc: "Beginner-friendly tracks: C, C++, Java, Python, Web, DBMS, Networking.", testid: "home-feature-paths" },
  { to: "/lab", icon: FlaskConical, color: "#FB7185", title: "Lab & Viva", desc: "Practical files, runnable programs with outputs and high-yield viva Q&A.", testid: "home-feature-lab" },
  { to: "/code-hub", icon: Code2, color: "#A78BFA", title: "Code Hub", desc: "Searchable programming examples with one-click copy and explanations.", testid: "home-feature-code" },
  { to: "/updates", icon: Bell, color: "#FBBF24", title: "Class Updates", desc: "Announcements, assignments, lecture summaries and exam alerts.", testid: "home-feature-updates" },
  { to: "/community", icon: MessageSquare, color: "#2DD4BF", title: "BCA Community", desc: "Ask doubts, help classmates and collate the collective brain.", testid: "home-feature-community" },
];

const CATEGORY_ICON: Record<string, typeof Bell> = {
  exam: ClipboardList,
  assignment: ClipboardList,
  lecture: GraduationCap,
  event: Sparkles,
};

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  // Non-blocking catalog probes: the hero and stats render with graceful fallbacks
  // even when the backend is unreachable (static preview / paused environment).
  const { data: library } = useQuery({
    queryKey: ["catalog", "library"],
    queryFn: () => apiGet<LibraryItem[]>("/catalog/library"),
  });
  const { data: papers } = useQuery({
    queryKey: ["catalog", "pyq"],
    queryFn: () => apiGet<PyqPaper[]>("/catalog/pyq"),
  });
  const { data: paths } = useQuery({
    queryKey: ["catalog", "paths"],
    queryFn: () => apiGet<LearningPath[]>("/catalog/paths"),
  });
  const { data: updates } = useQuery({
    queryKey: ["catalog", "updates"],
    queryFn: () => apiGet<ClassUpdate[]>("/catalog/updates"),
  });

  const upcoming = (updates ?? [])
    .filter((u) => u.due_at && new Date(u.due_at).getTime() > Date.now())
    .sort((a, b) => new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime())[0];
  const heroPath = (paths ?? [])[0];

  const submitSearch = () => {
    navigate(search.trim() ? `/library?q=${encodeURIComponent(search.trim())}` : "/library");
  };

  return (
    <div className="space-y-16">
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800" data-testid="home-hero">
        <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F17]/75 via-[#0B0F17]/90 to-[#0B0F17]" />
        <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <span className="live-dot size-1.5 rounded-full bg-emerald-400" />
              BCA CHAMPS · your semester, sorted
            </span>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]">
              Everything a BCA student needs.{" "}
              <span className="text-gradient">In one place.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              Digital library, previous year papers, the complete syllabus, lab resources, guided coding paths,
              a community that answers — and a study desk that keeps you on schedule.
            </p>

            <form
              className="mt-7 flex max-w-lg gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch();
              }}
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notes, e-books, papers…"
                  data-testid="home-hero-search-input"
                  className="bg-[#0B0F17]/80 pl-9"
                  aria-label="Search the library"
                />
              </div>
              <Button type="submit" data-testid="home-hero-search-button">
                Search
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Jump to papers:</span>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Link
                  key={n}
                  to={`/papers?semester=${n}`}
                  data-testid={`home-semester-pill-${n}`}
                  className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 transition-colors duration-200 hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-white"
                >
                  Sem {n}
                </Link>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/library" data-testid="home-cta-library" className={buttonVariants({ size: "lg" })}>
                Browse the Library <ArrowRight className="size-4" />
              </Link>
              <Link to="/community" data-testid="home-cta-community" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Ask the Community
              </Link>
            </div>
          </div>

          {/* feature matrix + live widget */}
          <div className="grid content-start gap-4 sm:grid-cols-2">
            {FEATURES.slice(0, 4).map((f) => (
              <Link key={f.to} to={f.to} data-testid={f.testid} className="group">
                <Card className="size-full border-slate-800 bg-[#111827]/90 backdrop-blur transition-[transform,border-color,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:border-indigo-500/40 group-hover:shadow-xl group-hover:shadow-indigo-500/10">
                  <CardContent className="flex flex-col gap-2 p-5">
                    <span
                      className="flex size-9 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${f.color}1f`, color: f.color }}
                    >
                      <f.icon className="size-4.5" />
                    </span>
                    <p className="font-heading text-base font-semibold">{f.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}

            <Card className="border-indigo-500/30 bg-indigo-500/10 sm:col-span-2" data-testid="home-live-widget">
              <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-heading text-sm font-semibold text-indigo-200">
                    <span className="live-dot size-2 rounded-full bg-emerald-400" />
                    {upcoming ? "Next up on your calendar" : "Keep the streak alive"}
                  </p>
                  <Link to="/updates" className="text-xs text-indigo-300 underline-offset-2 hover:underline">
                    All updates
                  </Link>
                </div>
                {upcoming ? (
                  <>
                    <p className="text-sm font-medium">{upcoming.title}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="capitalize">{upcoming.category}</Badge>
                      <Countdown due={upcoming.due_at!} testid="home-live-countdown" />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">Start a learning path tonight</p>
                    <p className="text-xs text-muted-foreground">Seven tracks from C to full-stack — five minutes a lesson.</p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ---------- stats strip ---------- */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        data-testid="home-stats"
      >
        {[
          { label: "Library materials", value: library?.length ?? 24, testid: "home-stat-library" },
          { label: "PYQ papers", value: papers?.length ?? 18, testid: "home-stat-pyq" },
          { label: "Learning tracks", value: paths?.length ?? 7, testid: "home-stat-paths" },
          { label: "Syllabus semesters", value: 6, testid: "home-stat-semesters" },
        ].map((s) => (
          <motion.div key={s.label} variants={fadeUpItem}>
            <Card className="border-slate-800 bg-[#111827]">
              <CardContent className="p-5">
                <p className="font-heading text-3xl font-semibold text-white" data-testid={s.testid}>
                  {s.value}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.section>

      {/* ---------- feature matrix ---------- */}
      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">The toolkit</p>
            <h2 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">Every module, one hub</h2>
          </div>
        </div>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((f) => (
            <motion.div key={f.to} variants={fadeUpItem}>
              <Link to={f.to} className="group block h-full">
                <Card className="h-full border-slate-800 bg-[#111827] transition-[transform,border-color,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:border-indigo-500/40 group-hover:shadow-xl group-hover:shadow-indigo-500/10">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <span
                      className="flex size-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${f.color}1f`, color: f.color }}
                    >
                      <f.icon className="size-5" />
                    </span>
                    <p className="font-heading text-base font-semibold">{f.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{f.desc}</p>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-indigo-300">
                      Open <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ---------- learning paths preview ---------- */}
      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">Learn by doing</p>
            <h2 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">Guided paths for the papers you write</h2>
          </div>
          <Link to="/paths" data-testid="home-paths-view-all" className={buttonVariants({ variant: "outline", size: "sm" })}>
            View all paths <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(paths ?? []).slice(0, 3).map((p) => (
            <Link key={p.slug} to={`/paths/${p.slug}`} data-testid={`home-path-card-${p.slug}`} className="group">
              <Card className="h-full border-slate-800 bg-[#111827] transition-[transform,border-color,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:border-indigo-500/40 group-hover:shadow-xl group-hover:shadow-indigo-500/10">
                <CardContent className="flex h-full flex-col gap-3 p-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md px-2 py-0.5 font-mono text-xs" style={{ backgroundColor: `${p.color}1f`, color: p.color }}>
                      {p.language}
                    </span>
                    <span className="text-xs text-muted-foreground">{p.hours}h · {p.level}</span>
                  </div>
                  <p className="font-heading text-lg font-semibold">{p.title}</p>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{p.description}</p>
                  <div className="mt-auto">
                    <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground">
                      <span>{p.modules.length} modules</span>
                      <span className="inline-flex items-center gap-1"><Star className="size-3 text-amber-400" /> beginner favourite</span>
                    </div>
                    <ProgressBar value={0} testid={`home-path-progress-${p.slug}`} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- updates + community band ---------- */}
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <Card className="border-slate-800 bg-[#111827]" data-testid="home-updates-preview">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-heading text-lg font-semibold">Fresh from class</p>
              <Link to="/updates" className="text-xs text-indigo-300 underline-offset-2 hover:underline">
                View all updates
              </Link>
            </div>
            <ul className="space-y-4">
              {(updates ?? []).slice(0, 3).map((u) => {
                const Icon = CATEGORY_ICON[u.category] ?? Bell;
                return (
                  <li key={u.id} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-indigo-300">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{u.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {u.subject || "Campus"} · {u.posted_by} · {timeAgo(u.posted_at)}
                      </p>
                    </div>
                    {u.priority === "high" && <Badge className="bg-amber-500/15 text-amber-400">High</Badge>}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <div className="relative overflow-hidden rounded-2xl border border-slate-800">
          <img src={COMMUNITY_IMG} alt="BCA students collaborating" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/70 to-[#0B0F17]/30" />
          <div className="relative flex h-full min-h-64 flex-col justify-end gap-4 p-6">
            <p className="font-heading text-xl font-semibold text-white">Stuck on an assignment at 2 AM?</p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              The BCA Community has your back — ask doubts, mark solutions, and save the moments that made the
              semester worth it.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/community" data-testid="home-community-cta" className={buttonVariants({ size: "sm" })}>
                <MessageSquare className="size-4" /> Open Community
              </Link>
              <Link to="/memories" data-testid="home-memories-cta" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Camera className="size-4" /> Class Memories
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
