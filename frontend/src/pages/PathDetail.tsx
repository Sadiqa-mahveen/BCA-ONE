import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { motion } from "motion/react";
import { ArrowLeft, Check, Clock, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiGet, apiPost } from "@/lib/api";
import type { LearningPath, PathProgress } from "@/lib/types";
import { CodeBlock, EmptyState, PageHeader, ProgressBar, fadeUpItem, staggerContainer } from "@/components/shared";
import { cn } from "@/lib/utils";

// A runnable first taste of each track — the "code playground" opener for the path.
const STARTERS: Record<string, { title: string; code: string }> = {
  "c-programming": {
    title: "hello.c",
    code: '#include <stdio.h>\n\nint main() {\n    char name[32];\n    printf("What\'s your name? ");\n    scanf("%31s", name);\n    printf("Hello, %s! Welcome to C.\\n", name);\n    return 0;\n}',
  },
  "cpp-oop": {
    title: "first_class.cpp",
    code: '#include <iostream>\n#include <vector>\n\nclass Student {\n    std::string name;\npublic:\n    Student(std::string n) : name(std::move(n)) {}\n    void greet() const { std::cout << "Hi, " << name << "!\\n"; }\n};\n\nint main() {\n    std::vector<Student> batch{ Student("Aarav"), Student("Priya") };\n    for (const auto& s : batch) s.greet();\n}',
  },
  "java-oop": {
    title: "Main.java",
    code: 'import java.util.List;\n\npublic class Main {\n    record Subject(String name, int credits) {}\n\n    public static void main(String[] args) {\n        List<Subject> sem = List.of(new Subject("DBMS", 4), new Subject("OS", 4));\n        sem.forEach(s -> System.out.println(s.name() + " — " + s.credits() + " credits"));\n    }\n}',
  },
  "python-data": {
    title: "first_steps.py",
    code: 'subjects = ["C", "Python", "DBMS", "Networks"]\nlengths = {s: len(s) for s in subjects}\n\nfor subject, n in lengths.items():\n    print(f"{subject:>8}: {'★' * min(n, 5)}")',
  },
  "web-dev": {
    title: "app.js",
    code: "const button = document.querySelector('#greet');\nbutton.addEventListener('click', () => {\n  const el = document.createElement('p');\n  el.textContent = 'Hello from the DOM!';\n  document.body.append(el);\n});",
  },
  "dbms-sql": {
    title: "first_queries.sql",
    code: "SELECT s.name, AVG(e.marks) AS average\nFROM STUDENT s\nJOIN ENROLLS e ON e.roll = s.roll\nGROUP BY s.name\nHAVING AVG(e.marks) > 60\nORDER BY average DESC;",
  },
  networking: {
    title: "resolve.py",
    code: 'import socket\n\nhost = "example.com"\nprint(socket.gethostbyname(host))  # 93.184.216.34 — DNS in one line\n\nwith socket.create_connection((host, 80), timeout=5) as s:\n    print("TCP connection established on port 80")',
  },
};

export default function PathDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();

  const { data: path, isLoading } = useQuery({
    queryKey: ["catalog", "paths", slug],
    queryFn: () => apiGet<LearningPath>(`/catalog/paths/${slug}`),
    enabled: !!slug,
  });

  const { data: progress } = useQuery({
    queryKey: ["me", "progress"],
    queryFn: () => apiGet<PathProgress[]>("/me/progress"),
    enabled: !!isSignedIn,
  });

  const toggleModule = useMutation({
    mutationFn: (module_id: string) =>
      apiPost<PathProgress>("/me/progress/toggle", { path_slug: slug, module_id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me", "progress"] }),
    onError: () => toast.error("Could not update progress — try again"),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-40 animate-pulse rounded-2xl bg-card/60" />
        <div className="h-64 animate-pulse rounded-2xl bg-card/60" />
      </div>
    );
  }

  if (!path) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Track not found"
        hint="This learning path doesn't exist — head back to the paths grid."
      />
    );
  }

  const myProgress = progress?.find((p) => p.path_slug === path.slug);
  const done = new Set(myProgress?.completed ?? []);
  const pct = Math.round((done.size / path.modules.length) * 100);
  const starter = STARTERS[path.slug] ?? { title: "snippet", code: "// starter code coming soon" };

  const onToggle = (moduleId: string) => {
    if (!isSignedIn) {
      toast.error("Sign in to save your progress on this track");
      return;
    }
    toggleModule.mutate(moduleId);
  };

  return (
    <div className="space-y-8">
      <Link to="/paths" data-testid="path-back-link" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        <ArrowLeft className="size-4" /> All paths
      </Link>

      <PageHeader
        overline={`${path.language} · ${path.level} · ${path.hours}h`}
        title={path.title}
        subtitle={path.description}
      />

      <Card className="border-indigo-500/30 bg-indigo-500/5" data-testid="path-progress-card">
        <CardContent className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">Your progress</span>
              <span className="text-muted-foreground" data-testid="path-progress-pct">
                {done.size} of {path.modules.length} modules · {pct}%
              </span>
            </div>
            <ProgressBar value={pct} testid="path-progress-bar" />
          </div>
          {!isSignedIn && (
            <Link to="/sign-in" data-testid="path-signin-cta" className={buttonVariants({ size: "sm" })}>
              Sign in to track progress
            </Link>
          )}
        </CardContent>
      </Card>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid gap-4 lg:grid-cols-2"
        data-testid="path-modules"
      >
        {path.modules.map((m, idx) => {
          const complete = done.has(m.id);
          return (
            <motion.div key={m.id} variants={fadeUpItem}>
              <Card
                className={cn(
                  "h-full border-slate-800 bg-[#111827] transition-[border-color] duration-200",
                  complete && "border-emerald-500/40",
                )}
              >
                <CardContent className="flex gap-4 p-5">
                  <button
                    onClick={() => onToggle(m.id)}
                    data-testid={`path-module-toggle-${m.id}`}
                    aria-label={complete ? "Mark module incomplete" : "Mark module complete"}
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200",
                      complete
                        ? "border-emerald-400 bg-emerald-400/15 text-emerald-400"
                        : "border-slate-600 text-transparent hover:border-indigo-400",
                    )}
                  >
                    <Check className="size-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={cn("font-heading font-semibold", complete && "text-emerald-300")}>
                        Module {idx + 1}: {m.title}
                      </h3>
                      <Badge variant="outline" className="gap-1">
                        <Clock className="size-3" /> {m.minutes}m
                      </Badge>
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {m.lessons.map((lesson) => (
                        <li key={lesson} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-indigo-400" />
                          {lesson}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold">Try it now — starter code</h2>
          <Badge variant="outline" className="font-mono text-xs">{path.language}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Copy this into any compiler or online playground and run it — the first lesson of Module 1 starts here.
        </p>
        <CodeBlock
          code={starter.code}
          title={starter.title}
          blockTestid="path-starter-codeblock"
          copyTestid="path-starter-copy-btn"
        />
      </div>
    </div>
  );
}
