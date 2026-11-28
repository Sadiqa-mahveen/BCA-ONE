import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight, Terminal } from "lucide-react";
import { useAuth } from "@clerk/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { apiGet } from "@/lib/api";
import type { LearningPath, PathProgress } from "@/lib/types";
import { CardSkeleton, EmptyState, PageHeader, ProgressBar, fadeUpItem, staggerContainer } from "@/components/shared";

function ProgressRing({ pct, color }: { pct: number; color: string }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 48 48" className="size-12 -rotate-90" data-testid={`paths-ring-${pct.toFixed(0)}`}>
      <circle cx="24" cy="24" r={r} fill="none" stroke="#1E293B" strokeWidth="5" />
      <circle
        cx="24"
        cy="24"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct / 100)}
        className="transition-[stroke-dashoffset] duration-500"
      />
    </svg>
  );
}

export default function Paths() {
  const { isSignedIn } = useAuth();
  const { data: paths, isLoading } = useQuery({
    queryKey: ["catalog", "paths"],
    queryFn: () => apiGet<LearningPath[]>("/catalog/paths"),
  });
  const { data: progress } = useQuery({
    queryKey: ["me", "progress"],
    queryFn: () => apiGet<PathProgress[]>("/me/progress"),
    enabled: !!isSignedIn,
  });

  const progressFor = (slug: string, total: number) => {
    const p = progress?.find((x) => x.path_slug === slug);
    if (!p || total === 0) return 0;
    return Math.round((p.completed.length / total) * 100);
  };

  return (
    <div>
      <PageHeader
        overline="Learning Paths"
        title="Beginner-friendly tracks that actually finish"
        subtitle="Seven guided tracks — C, C++, Java, Python, Web Development, DBMS and Networking — broken into short lessons with checklists that track your progress."
      />

      {isLoading ? (
        <CardSkeleton count={6} />
      ) : !paths || paths.length === 0 ? (
        <EmptyState
          icon={Terminal}
          title="No learning paths yet"
          hint="The tracks are still loading — refresh in a moment."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          data-testid="paths-grid"
        >
          {paths.map((p) => {
            const pct = isSignedIn ? progressFor(p.slug, p.modules.length) : 0;
            return (
              <motion.div key={p.slug} variants={fadeUpItem} className="h-full">
                <Link to={`/paths/${p.slug}`} data-testid={`paths-card-${p.slug}`} className="group block h-full">
                  <Card className="flex h-full flex-col border-slate-800 bg-[#111827] transition-[transform,border-color,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:border-indigo-500/40 group-hover:shadow-xl group-hover:shadow-indigo-500/10">
                    <CardContent className="flex flex-1 flex-col gap-3 p-5">
                      <div className="flex items-start justify-between">
                        <span
                          className="rounded-md px-2 py-0.5 font-mono text-xs"
                          style={{ backgroundColor: `${p.color}1f`, color: p.color }}
                        >
                          {p.language}
                        </span>
                        {isSignedIn && pct > 0 ? (
                          <ProgressRing pct={pct} color={p.color} />
                        ) : (
                          <Badge variant="outline">{p.level}</Badge>
                        )}
                      </div>
                      <h3 className="font-heading text-lg font-semibold leading-snug">{p.title}</h3>
                      <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">{p.description}</p>
                      <div className="mt-auto space-y-2 pt-2">
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>
                            {p.modules.length} modules · {p.hours}h
                          </span>
                          {isSignedIn && <span data-testid={`paths-progress-label-${p.slug}`}>{pct}% done</span>}
                        </div>
                        <ProgressBar value={pct} testid={`paths-progress-${p.slug}`} />
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300">
                          {pct > 0 ? "Continue track" : "Start track"}{" "}
                          <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
