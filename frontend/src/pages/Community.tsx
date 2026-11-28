import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { motion } from "motion/react";
import {
  ArrowUp,
  BadgeCheck,
  CheckCircle2,
  MessageSquare,
  MessagesSquare,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiGet, apiPatch, apiPost } from "@/lib/api";
import type { CommunityPost, PostWithReplies, Reply } from "@/lib/types";
import { CardSkeleton, EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

const SUBJECT_TAGS = ["General", "Programming in C", "Data Structures", "Java Programming", "Python Programming", "Database Management Systems", "Computer Networks", "Operating Systems", "Web Technologies"];

function AskDialog({ triggerTestid }: { triggerTestid: string }) {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("doubt");
  const [subject, setSubject] = useState("General");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const create = useMutation({
    mutationFn: () => apiPost<CommunityPost>("/community", { title, body, subject, kind }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
      toast.success("Posted! The community has been notified.");
      setOpen(false);
      setTitle("");
      setBody("");
    },
    onError: (e) => toast.error(`Could not post — ${e instanceof Error ? e.message : "try again"}`),
  });

  const submit = () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Add a title and a few details first");
      return;
    }
    create.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button data-testid={triggerTestid} />}>
        <Sparkles className="size-4" /> Ask a doubt
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Post to the BCA Community</DialogTitle>
          <DialogDescription>
            Be specific — mention the subject, what you tried and where you're stuck.
          </DialogDescription>
        </DialogHeader>
        {isSignedIn ? (
          <div className="space-y-4" data-testid="community-post-form">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Type</Label>
                <Select value={kind} onValueChange={(v: string) => setKind(v)}>
                  <SelectTrigger data-testid="community-kind-select">
                    <SelectValue>{kind === "doubt" ? "Doubt" : "Discussion"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doubt">Doubt</SelectItem>
                    <SelectItem value="discussion">Discussion</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Subject tag</Label>
                <Select value={subject} onValueChange={(v: string) => setSubject(v)}>
                  <SelectTrigger data-testid="community-subject-select">
                    <SelectValue>{subject}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECT_TAGS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Why is my merge sort slower than bubble sort?"
                data-testid="community-title-input"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Details</Label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={5}
                placeholder="Describe the problem, paste the error, share what you tried…"
                data-testid="community-body-input"
              />
            </div>
            <Button className="w-full" onClick={submit} disabled={create.isPending} data-testid="community-post-submit">
              <Send className="size-4" /> {create.isPending ? "Posting…" : "Post to community"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-slate-700 p-8 text-center" data-testid="community-signin-gate">
            <MessageSquare className="size-8 text-indigo-400" />
            <p className="text-sm text-muted-foreground">Browsing is open to everyone — posting needs an account so classmates know who's helping.</p>
            <Link to="/sign-in" data-testid="community-signin-link" className={buttonVariants({ size: "sm" })}>
              Sign in to post
            </Link>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReplyForm({ postId }: { postId: string }) {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");

  const create = useMutation({
    mutationFn: () => apiPost<Reply>(`/community/${postId}/replies`, { body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
      toast.success("Reply posted");
      setBody("");
    },
    onError: () => toast.error("Could not post your reply — try again"),
  });

  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-700 p-4">
        <p className="text-xs text-muted-foreground">Sign in to help out — answers can be marked as solutions.</p>
        <Link to="/sign-in" data-testid={`community-reply-signin-${postId}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Input
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a helpful answer…"
        data-testid={`community-reply-input-${postId}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" && body.trim()) create.mutate();
        }}
      />
      <Button size="icon" onClick={() => body.trim() && create.mutate()} disabled={create.isPending} data-testid={`community-reply-submit-${postId}`} aria-label="Post reply">
        <Send className="size-4" />
      </Button>
    </div>
  );
}

function PostDetailDialog({ postId, onClose }: { postId: string; onClose: () => void }) {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["community", postId],
    queryFn: () => apiGet<PostWithReplies>(`/community/${postId}`),
  });

  const markSolution = useMutation({
    mutationFn: (replyId: string) =>
      apiPatch<Reply>(`/community/${postId}/replies/${replyId}/solution`, { mark: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
      toast.success("Marked as the accepted solution");
    },
    onError: () => toast.error("Could not mark the solution"),
  });

  const post = data?.post;
  const isMine = !!post && post.author_id === userId;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        {isLoading || !post ? (
          <div className="space-y-3 py-6">
            <div className="h-5 w-2/3 animate-pulse rounded bg-secondary" />
            <div className="h-20 animate-pulse rounded bg-secondary" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className={post.kind === "doubt" ? "bg-amber-500/15 text-amber-300" : "bg-sky-500/15 text-sky-300"}>
                  {post.kind}
                </Badge>
                <Badge variant="outline">{post.subject}</Badge>
                {post.solved && (
                  <Badge className="bg-emerald-500/15 text-emerald-300" data-testid="community-solved-badge">
                    <CheckCircle2 className="size-3" /> Solved
                  </Badge>
                )}
              </div>
              <DialogTitle className="text-left">{post.title}</DialogTitle>
              <DialogDescription>
                {post.author_name} · {timeAgo(post.created_at)}
              </DialogDescription>
            </DialogHeader>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">{post.body}</p>

            <div className="space-y-3" data-testid={`community-thread-${postId}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {data.replies.length} repl{data.replies.length === 1 ? "y" : "ies"}
              </p>
              {data.replies.map((r) => (
                <div
                  key={r.id}
                  className={cn(
                    "rounded-xl border p-4",
                    r.is_solution ? "border-emerald-500/40 bg-emerald-500/5" : "border-slate-800 bg-[#0B0F17]",
                  )}
                  data-testid={`community-reply-${r.id}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      {r.author_name}
                      {r.is_solution && (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <BadgeCheck className="size-3.5" /> Solution
                        </span>
                      )}
                    </p>
                    <span className="text-[11px] text-muted-foreground">{timeAgo(r.created_at)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-200">{r.body}</p>
                  {isMine && !r.is_solution && (
                    <Button
                      variant="outline"
                      size="xs"
                      className="mt-3"
                      onClick={() => markSolution.mutate(r.id)}
                      disabled={markSolution.isPending}
                      data-testid={`community-mark-solution-${r.id}`}
                    >
                      <BadgeCheck className="size-3.5" /> Mark as solution
                    </Button>
                  )}
                </div>
              ))}
              <ReplyForm postId={postId} />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function Community() {
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["community"],
    queryFn: () => apiGet<CommunityPost[]>("/community"),
  });

  const { userId } = useAuth();

  const upvote = useMutation({
    mutationFn: (postId: string) => apiPost<{ upvotes: number; upvoted: boolean }>(`/community/${postId}/upvote`, {}),
    onSuccess: (res) => {
      toast.success(res.upvoted ? "Upvoted — good question spotting" : "Upvote removed");
    },
    onError: () => toast.error("Sign in to upvote posts"),
  });

  const posts = (data ?? []).filter((p) => filter === "all" || p.kind === filter);
  const upvoted = (p: CommunityPost) => !!userId && p.upvotes.includes(userId);

  const onUpvote = (p: CommunityPost) => {
    if (!userId) {
      toast.error("Sign in to upvote and help the best answers rise");
      return;
    }
    upvote.mutate(p.id);
  };

  return (
    <div>
      <PageHeader
        overline="BCA Community"
        title="Ask. Answer. Ascend together."
        subtitle="Doubt-solving and discussions for every subject — browsing is open to all, posting and replies need sign-in."
        action={<AskDialog triggerTestid="community-ask-button" />}
      />

      <div className="mb-6 flex flex-wrap gap-2" data-testid="community-kind-filter">
        {["all", "doubt", "discussion"].map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            data-testid={`community-filter-${k}`}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors duration-200",
              filter === k
                ? "border-indigo-500/60 bg-indigo-500/15 text-white"
                : "border-slate-700 text-muted-foreground hover:border-indigo-500/40 hover:text-white",
            )}
          >
            {k === "all" ? "All posts" : `${k}s`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardSkeleton count={4} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="Silence in the community"
          hint="Be the first to post a doubt or start a discussion — someone out there is stuck on the same thing."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="space-y-4"
          data-testid="community-list"
        >
          {posts.map((p) => (
            <motion.div key={p.id} variants={fadeUpItem}>
              <Card className="border-slate-800 bg-[#111827] transition-[border-color] duration-200 hover:border-indigo-500/40">
                <CardContent className="flex gap-4 p-5" data-testid={`community-post-${p.id}`}>
                  <button
                    onClick={() => onUpvote(p)}
                    data-testid={`community-upvote-${p.id}`}
                    aria-label={upvoted(p) ? "Remove upvote" : "Upvote post"}
                    className={cn(
                      "flex h-fit flex-col items-center gap-0.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors duration-200",
                      upvoted(p)
                        ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-300"
                        : "border-slate-700 text-muted-foreground hover:border-indigo-500/40 hover:text-white",
                    )}
                  >
                    <ArrowUp className="size-4" />
                    <span data-testid={`community-upvote-count-${p.id}`}>{p.upvotes.length}</span>
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className={p.kind === "doubt" ? "bg-amber-500/15 text-amber-300" : "bg-sky-500/15 text-sky-300"}>
                        {p.kind}
                      </Badge>
                      <Badge variant="outline">{p.subject}</Badge>
                      {p.solved && <Badge className="bg-emerald-500/15 text-emerald-300">Solved</Badge>}
                    </div>
                    <button onClick={() => setSelected(p.id)} className="mt-2 block w-full text-left" data-testid={`community-open-${p.id}`}>
                      <h3 className="font-heading text-lg font-semibold leading-snug transition-colors duration-200 hover:text-indigo-300">
                        {p.title}
                      </h3>
                    </button>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.body}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-medium text-slate-300">{p.author_name}</span>
                      <span>{timeAgo(p.created_at)}</span>
                      <button
                        onClick={() => setSelected(p.id)}
                        className="inline-flex items-center gap-1 transition-colors hover:text-indigo-300"
                        data-testid={`community-replies-${p.id}`}
                      >
                        <MessageSquare className="size-3.5" /> {p.reply_count} repl{p.reply_count === 1 ? "y" : "ies"}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {selected && <PostDetailDialog postId={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
