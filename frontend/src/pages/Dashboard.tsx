import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  ClipboardList,
  Clock,
  Code2,
  FileText,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import type {
  Bookmark,
  ClassUpdate,
  Deadline,
  Exam,
  LearningPath,
  PathProgress,
  Profile,
  TimetableEntry,
} from "@/lib/types";
import { Countdown, PageHeader, ProgressBar } from "@/components/shared";
import { DAYS, daysUntil, fmtDate } from "@/lib/format";

const BOOKMARK_ICON: Record<string, typeof BookOpen> = {
  library: BookOpen,
  pyq: FileText,
  code: Code2,
};

const BOOKMARK_TO: Record<string, string> = {
  library: "/library",
  pyq: "/papers",
  code: "/code-hub",
};

export default function Dashboard() {
  const { isSignedIn, isLoaded } = useAuth();

  const { data: profile } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiGet<Profile>("/me"),
    enabled: !!isSignedIn,
  });
  const { data: timetable } = useQuery({
    queryKey: ["me", "timetable"],
    queryFn: () => apiGet<TimetableEntry[]>("/me/timetable"),
    enabled: !!isSignedIn,
  });
  const { data: deadlines } = useQuery({
    queryKey: ["me", "deadlines"],
    queryFn: () => apiGet<Deadline[]>("/me/deadlines"),
    enabled: !!isSignedIn,
  });
  const { data: exams } = useQuery({
    queryKey: ["me", "exams"],
    queryFn: () => apiGet<Exam[]>("/me/exams"),
    enabled: !!isSignedIn,
  });
  const { data: bookmarks } = useQuery({
    queryKey: ["me", "bookmarks"],
    queryFn: () => apiGet<Bookmark[]>("/me/bookmarks"),
    enabled: !!isSignedIn,
  });
  const { data: progress } = useQuery({
    queryKey: ["me", "progress"],
    queryFn: () => apiGet<PathProgress[]>("/me/progress"),
    enabled: !!isSignedIn,
  });
  const { data: paths } = useQuery({
    queryKey: ["catalog", "paths"],
    queryFn: () => apiGet<LearningPath[]>("/catalog/paths"),
  });
  const { data: updates } = useQuery({
    queryKey: ["catalog", "updates"],
    queryFn: () => apiGet<ClassUpdate[]>("/catalog/updates"),
  });

  const queryClient = useQueryClient();

  const setSemester = useMutation({
    mutationFn: (semester: number) => apiPatch<Profile>("/me", { semester }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Semester updated — papers and notes will follow");
    },
    onError: () => toast.error("Could not update semester"),
  });

  if (!isLoaded) {
    return <div className="flex h-64 items-center justify-center text-muted-foreground">Loading your desk…</div>;
  }
  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  const name = profile?.name?.trim() || "Champ";
  const firstName = name.split(" ")[0];

  // overall BCA milestone progress across all learning tracks
  const totalModules = (paths ?? []).reduce((sum, p) => sum + p.modules.length, 0);
  const doneModules = (progress ?? []).reduce((sum, p) => sum + p.completed.length, 0);
  const overallPct = totalModules ? Math.round((doneModules / totalModules) * 100) : 0;

  const openDeadlines = (deadlines ?? []).filter((d) => !d.done);
  const classAssignments = (updates ?? [])
    .filter((u) => u.category === "assignment" && u.due_at)
    .sort((a, b) => new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime())
    .slice(0, 3);

  const stats = [
    { label: "Modules completed", value: doneModules, testid: "dash-stat-modules" },
    { label: "Materials saved", value: bookmarks?.length ?? 0, testid: "dash-stat-saved" },
    { label: "Open deadlines", value: openDeadlines.length, testid: "dash-stat-deadlines" },
    { label: "Exams ahead", value: (exams ?? []).filter((e) => daysUntil(`${e.exam_date}T09:00:00`) >= 0).length, testid: "dash-stat-exams" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        overline="My Study Desk"
        title={`Hello, ${firstName}`}
        subtitle="Your personal command center — timetable, deadlines, exam reminders, saved materials and progress across every learning track."
        action={
          <div className="grid gap-1.5">
            <Label className="sr-only">Your semester</Label>
            <Select
              value={String(profile?.semester ?? 1)}
              onValueChange={(v: string) => setSemester.mutate(Number(v))}
            >
              <SelectTrigger data-testid="dash-semester-select" className="w-44">
                <SelectValue>{`Semester ${profile?.semester ?? 1}`}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    Semester {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {/* ---------- overview card ---------- */}
      <Card className="border-indigo-500/30 bg-indigo-500/5" data-testid="dash-overview">
        <CardContent className="space-y-4 p-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-card/70 p-4">
                <p className="font-heading text-2xl font-semibold" data-testid={s.testid}>
                  {s.value}
                </p>
                <p className="mt-0.5 text-xs uppercase tracking-[0.12em] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">BCA milestone progress</span>
              <span className="text-muted-foreground" data-testid="dash-overall-pct">
                {doneModules}/{totalModules} modules · {overallPct}%
              </span>
            </div>
            <ProgressBar value={overallPct} testid="dash-overall-progress" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
        {/* ---------- timetable ---------- */}
        <TimetableCard entries={timetable ?? []} />

        {/* ---------- deadlines ---------- */}
        <DeadlinesCard deadlines={deadlines ?? []} classAssignments={classAssignments} />

        {/* ---------- exams ---------- */}
        <ExamsCard exams={exams ?? []} />

        {/* ---------- saved materials ---------- */}
        <Card className="border-slate-800 bg-[#111827] lg:col-span-4" data-testid="dash-saved-card">
          <CardContent className="flex h-full flex-col gap-3 p-6">
            <p className="flex items-center gap-2 font-heading text-lg font-semibold">
              <BookOpen className="size-5 text-indigo-400" /> Saved materials
            </p>
            {(bookmarks ?? []).length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-muted-foreground">
                Nothing saved yet — tap the bookmark on any library item, paper or code example.
              </p>
            ) : (
              <ul className="space-y-2" data-testid="dash-saved-list">
                {(bookmarks ?? []).map((b) => {
                  const Icon = BOOKMARK_ICON[b.item_type] ?? BookOpen;
                  return (
                    <li key={b.id}>
                      <Link
                        to={BOOKMARK_TO[b.item_type] ?? "/library"}
                        data-testid={`dash-saved-item-${b.id}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-3 transition-colors duration-200 hover:border-indigo-500/40"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-indigo-300">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">{b.title}</span>
                          {b.subtitle && <span className="block truncate text-xs text-muted-foreground">{b.subtitle}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* ---------- path progress ---------- */}
        <Card className="border-slate-800 bg-[#111827] lg:col-span-8" data-testid="dash-paths-card">
          <CardContent className="flex h-full flex-col gap-4 p-6">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-heading text-lg font-semibold">
                <UserCheck className="size-5 text-indigo-400" /> Learning track progress
              </p>
              <Link to="/paths" data-testid="dash-paths-link" className={buttonVariants({ variant: "outline", size: "xs" })}>
                Browse paths
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2" data-testid="dash-paths-grid">
              {(paths ?? []).map((p) => {
                const prog = progress?.find((x) => x.path_slug === p.slug);
                const pct = prog && p.modules.length ? Math.round((prog.completed.length / p.modules.length) * 100) : 0;
                return (
                  <Link key={p.slug} to={`/paths/${p.slug}`} data-testid={`dash-path-${p.slug}`} className="group">
                    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 transition-colors duration-200 group-hover:border-indigo-500/40">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="rounded px-1.5 py-0.5 font-mono text-[11px]" style={{ backgroundColor: `${p.color}1f`, color: p.color }}>
                          {p.language}
                        </span>
                        <span className="text-xs text-muted-foreground">{pct}%</span>
                      </div>
                      <p className="mb-2 truncate text-sm font-medium">{p.title}</p>
                      <ProgressBar value={pct} testid={`dash-path-progress-${p.slug}`} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ---------- timetable ----------
function TimetableCard({ entries }: { entries: TimetableEntry[] }) {
  const queryClient = useQueryClient();
  const [day, setDay] = useState("Monday");
  const [subject, setSubject] = useState("");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [room, setRoom] = useState("");

  const add = useMutation({
    mutationFn: () => apiPost<TimetableEntry>("/me/timetable", { day, subject, start, end, room }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "timetable"] });
      toast.success("Class added to your timetable");
      setSubject("");
      setRoom("");
    },
    onError: () => toast.error("Could not add the class"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiDelete(`/me/timetable/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "timetable"] });
      toast.success("Class removed");
    },
    onError: () => toast.error("Could not remove the class"),
  });

  const submit = () => {
    if (!subject.trim()) {
      toast.error("What subject is this class?");
      return;
    }
    add.mutate();
  };

  return (
    <Card className="border-slate-800 bg-[#111827] lg:col-span-4" data-testid="dash-timetable-card">
      <CardContent className="flex h-full flex-col gap-4 p-6">
        <p className="flex items-center gap-2 font-heading text-lg font-semibold">
          <Clock className="size-5 text-indigo-400" /> Weekly timetable
        </p>

        <div className="grid grid-cols-2 gap-2" data-testid="dash-timetable-form">
          <Select value={day} onValueChange={(v: string) => setDay(v)}>
            <SelectTrigger data-testid="dash-timetable-day" size="sm">
              <SelectValue>{day}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {DAYS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            data-testid="dash-timetable-subject"
            className="bg-[#0B0F17]"
          />
          <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} data-testid="dash-timetable-start" className="bg-[#0B0F17]" />
          <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} data-testid="dash-timetable-end" className="bg-[#0B0F17]" />
          <Input
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="Room (optional)"
            data-testid="dash-timetable-room"
            className="col-span-2 bg-[#0B0F17]"
          />
          <Button size="sm" className="col-span-2" onClick={submit} disabled={add.isPending} data-testid="dash-timetable-add">
            <Plus className="size-4" /> Add class
          </Button>
        </div>

        {entries.length === 0 ? (
          <p className="mt-auto rounded-xl border border-dashed border-slate-700 p-4 text-sm text-muted-foreground">
            No classes yet — build your week above.
          </p>
        ) : (
          <div className="space-y-3 overflow-y-auto" data-testid="dash-timetable-list">
            {DAYS.filter((d) => entries.some((e) => e.day === d)).map((d) => (
              <div key={d}>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{d}</p>
                <ul className="space-y-1.5">
                  {entries
                    .filter((e) => e.day === d)
                    .map((e) => (
                      <li
                        key={e.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2 text-sm"
                        data-testid={`dash-timetable-entry-${e.id}`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{e.subject}</span>
                          <span className="text-xs text-muted-foreground">
                            {e.start}–{e.end}
                            {e.room ? ` · ${e.room}` : ""}
                          </span>
                        </span>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => remove.mutate(e.id)}
                          data-testid={`dash-timetable-delete-${e.id}`}
                          aria-label="Remove class"
                        >
                          <Trash2 className="size-3.5 text-rose-400" />
                        </Button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------- deadlines ----------
function DeadlinesCard({ deadlines, classAssignments }: { deadlines: Deadline[]; classAssignments: ClassUpdate[] }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [due, setDue] = useState("");

  const add = useMutation({
    mutationFn: () => apiPost<Deadline>("/me/deadlines", { title, subject, due: new Date(due).toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "deadlines"] });
      toast.success("Deadline tracked");
      setTitle("");
      setDue("");
    },
    onError: () => toast.error("Could not add the deadline"),
  });

  const setDone = useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      apiPatch<Deadline>(`/me/deadlines/${id}`, { done }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me", "deadlines"] }),
    onError: () => toast.error("Could not update the deadline"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiDelete(`/me/deadlines/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "deadlines"] });
      toast.success("Deadline removed");
    },
    onError: () => toast.error("Could not remove the deadline"),
  });

  const submit = () => {
    if (!title.trim() || !due) {
      toast.error("Add a title and a due date");
      return;
    }
    add.mutate();
  };

  const sorted = [...deadlines].sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());

  return (
    <Card className="border-slate-800 bg-[#111827] lg:col-span-4" data-testid="dash-deadlines-card">
      <CardContent className="flex h-full flex-col gap-4 p-6">
        <p className="flex items-center gap-2 font-heading text-lg font-semibold">
          <ClipboardList className="size-5 text-amber-400" /> Deadlines
        </p>

        <div className="grid gap-2" data-testid="dash-deadline-form">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. OS assignment 2"
            data-testid="dash-deadline-title"
            className="bg-[#0B0F17]"
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              data-testid="dash-deadline-subject"
              className="bg-[#0B0F17]"
            />
            <Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} data-testid="dash-deadline-due" className="bg-[#0B0F17]" />
          </div>
          <Button size="sm" onClick={submit} disabled={add.isPending} data-testid="dash-deadline-add">
            <Plus className="size-4" /> Add deadline
          </Button>
        </div>

        <div className="space-y-2 overflow-y-auto" data-testid="dash-deadline-list">
          {sorted.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-muted-foreground">
              No personal deadlines — add one above, class assignments show up below automatically.
            </p>
          )}
          {sorted.map((d) => (
            <div key={d.id} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-3" data-testid={`dash-deadline-${d.id}`}>
              <button
                onClick={() => setDone.mutate({ id: d.id, done: !d.done })}
                data-testid={`dash-deadline-done-${d.id}`}
                aria-label={d.done ? "Mark as not done" : "Mark as done"}
                className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
                  d.done ? "border-emerald-400 bg-emerald-400/15 text-emerald-400" : "border-slate-600 text-transparent hover:border-emerald-400"
                }`}
              >
                <Check className="size-3" />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${d.done ? "text-muted-foreground line-through" : ""}`}>{d.title}</p>
                <p className="text-xs text-muted-foreground">
                  {d.subject ? `${d.subject} · ` : ""}
                  {fmtDate(d.due)}
                </p>
              </div>
              {!d.done && <Countdown due={d.due} testid={`dash-deadline-countdown-${d.id}`} />}
              <Button variant="ghost" size="icon-xs" onClick={() => remove.mutate(d.id)} data-testid={`dash-deadline-delete-${d.id}`} aria-label="Remove deadline">
                <Trash2 className="size-3.5 text-rose-400" />
              </Button>
            </div>
          ))}
        </div>

        {classAssignments.length > 0 && (
          <div className="mt-auto border-t border-slate-800 pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              From the class noticeboard
            </p>
            <ul className="space-y-2" data-testid="dash-class-assignments">
              {classAssignments.map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2">
                  <Link to="/updates" className="min-w-0 text-sm transition-colors hover:text-indigo-300" data-testid={`dash-class-assignment-${u.id}`}>
                    <span className="block truncate font-medium">{u.title}</span>
                    <span className="text-xs text-muted-foreground">{u.subject || "Class"}</span>
                  </Link>
                  <Countdown due={u.due_at!} testid={`dash-class-countdown-${u.id}`} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------- exams ----------
function ExamsCard({ exams }: { exams: Exam[] }) {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [note, setNote] = useState("");

  const add = useMutation({
    mutationFn: () => apiPost<Exam>("/me/exams", { subject, exam_date: examDate, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "exams"] });
      toast.success("Exam reminder set — the countdown is on");
      setSubject("");
      setNote("");
    },
    onError: () => toast.error("Could not add the exam reminder"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiDelete(`/me/exams/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "exams"] });
      toast.success("Exam reminder removed");
    },
    onError: () => toast.error("Could not remove the reminder"),
  });

  const submit = () => {
    if (!subject.trim() || !examDate) {
      toast.error("Add the subject and exam date");
      return;
    }
    add.mutate();
  };

  const sorted = [...exams].sort((a, b) => a.exam_date.localeCompare(b.exam_date));

  return (
    <Card className="border-slate-800 bg-[#111827] lg:col-span-4" data-testid="dash-exams-card">
      <CardContent className="flex h-full flex-col gap-4 p-6">
        <p className="flex items-center gap-2 font-heading text-lg font-semibold">
          <Bell className="size-5 text-rose-400" /> Exam reminders
        </p>

        <div className="grid gap-2" data-testid="dash-exam-form">
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Operating Systems"
            data-testid="dash-exam-subject"
            className="bg-[#0B0F17]"
          />
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} data-testid="dash-exam-date" className="bg-[#0B0F17]" />
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (optional)"
              data-testid="dash-exam-note"
              className="bg-[#0B0F17]"
            />
          </div>
          <Button size="sm" onClick={submit} disabled={add.isPending} data-testid="dash-exam-add">
            <CalendarClock className="size-4" /> Set reminder
          </Button>
        </div>

        <div className="space-y-2 overflow-y-auto" data-testid="dash-exam-list">
          {sorted.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-muted-foreground">
              No exams tracked yet — add your next paper and watch the countdown.
            </p>
          )}
          {sorted.map((e) => {
            const days = daysUntil(`${e.exam_date}T09:00:00`);
            return (
              <div key={e.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3" data-testid={`dash-exam-${e.id}`}>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {fmtDate(e.exam_date)}
                    {e.note ? ` · ${e.note}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge
                    className={
                      days < 0
                        ? "bg-slate-600/30 text-slate-400"
                        : days <= 7
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-amber-500/15 text-amber-300"
                    }
                    data-testid={`dash-exam-countdown-${e.id}`}
                  >
                    {days < 0 ? "Done" : days === 0 ? "Today" : `${days}d away`}
                  </Badge>
                  <Button variant="ghost" size="icon-xs" onClick={() => remove.mutate(e.id)} data-testid={`dash-exam-delete-${e.id}`} aria-label="Remove exam reminder">
                    <Trash2 className="size-3.5 text-rose-400" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
