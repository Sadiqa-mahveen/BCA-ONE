import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { BookOpen, ChevronDown, FileText, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiGet } from "@/lib/api";
import type { SyllabusSemester, SyllabusSubject } from "@/lib/types";
import { CardSkeleton, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { cn } from "@/lib/utils";

function SubjectCard({ subject }: { subject: SyllabusSubject }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="flex h-full flex-col border-slate-800 bg-[#111827] transition-[border-color,box-shadow] duration-200 hover:border-indigo-500/40">
      <CardContent className="flex flex-1 flex-col gap-3 p-5" data-testid={`syllabus-subject-${subject.code}`}>
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline" className="font-mono text-xs">{subject.code}</Badge>
          <Badge variant="secondary">{subject.credits} credits</Badge>
        </div>
        <h3 className="font-heading text-lg font-semibold leading-snug">{subject.name}</h3>

        <Button
          variant="ghost"
          size="sm"
          className="justify-start px-2 text-indigo-300"
          onClick={() => setOpen((o) => !o)}
          data-testid={`syllabus-units-toggle-${subject.code}`}
          aria-expanded={open}
        >
          <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
          {subject.units.length} units
        </Button>
        {open && (
          <ul className="space-y-3" data-testid={`syllabus-units-${subject.code}`}>
            {subject.units.map((u, i) => (
              <li key={i} className="rounded-lg border border-slate-800/70 bg-[#0B0F17] p-3">
                <p className="text-sm font-medium text-indigo-200">
                  Unit {i + 1}: {u.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{u.topics.join(" · ")}</p>
              </li>
            ))}
          </ul>
        )}

        {subject.books.length > 0 && (
          <div className="mt-auto">
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Recommended books
            </p>
            <ul className="space-y-1">
              {subject.books.map((b) => (
                <li key={b} className="text-xs text-slate-300">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Link
            to={`/library?subject=${encodeURIComponent(subject.name)}`}
            data-testid={`syllabus-jump-notes-${subject.code}`}
            className="flex-1"
          >
            <Button variant="outline" size="sm" className="w-full">
              <BookOpen className="size-3.5" /> Notes
            </Button>
          </Link>
          <Link
            to={`/papers?subject=${encodeURIComponent(subject.name)}`}
            data-testid={`syllabus-jump-pyq-${subject.code}`}
            className="flex-1"
          >
            <Button variant="outline" size="sm" className="w-full">
              <FileText className="size-3.5" /> PYQs
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Syllabus() {
  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "syllabus"],
    queryFn: () => apiGet<SyllabusSemester[]>("/catalog/syllabus"),
  });

  const semesters = data ?? [];

  return (
    <div>
      <PageHeader
        overline="Syllabus Navigator"
        title="The complete BCA syllabus"
        subtitle="All six semesters, unit by unit — with recommended books and one-click jumps to notes and papers."
      />

      {isLoading ? (
        <CardSkeleton count={3} />
      ) : semesters.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Syllabus not loaded"
          hint="The syllabus browser needs the backend to respond — refresh in a moment."
        />
      ) : (
        <Tabs defaultValue="1" data-testid="syllabus-tabs">
          <TabsList className="flex-wrap" data-testid="syllabus-tab-list">
            {semesters.map((s) => (
              <TabsTrigger key={s.semester} value={String(s.semester)} data-testid={`syllabus-tab-${s.semester}`}>
                Sem {s.semester}
              </TabsTrigger>
            ))}
          </TabsList>
          {semesters.map((s) => {
            const credits = s.subjects.reduce((sum, sub) => sum + sub.credits, 0);
            return (
              <TabsContent key={s.semester} value={String(s.semester)} className="mt-6">
                <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Badge className="bg-indigo-500/15 text-indigo-300">Semester {s.semester}</Badge>
                  <span data-testid={`syllabus-summary-${s.semester}`}>
                    {s.subjects.length} subjects · {credits} credits
                  </span>
                </div>
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                  {s.subjects.map((sub) => (
                    <motion.div key={sub.code} variants={fadeUpItem} className="h-full">
                      <SubjectCard subject={sub} />
                    </motion.div>
                  ))}
                </motion.div>
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </div>
  );
}
