import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { motion } from "motion/react";
import { Camera, Heart, Plus, Tag } from "lucide-react";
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
import { apiGet, apiPost } from "@/lib/api";
import type { Memory } from "@/lib/types";
import { EmptyState, PageHeader, fadeUpItem, staggerContainer } from "@/components/shared";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

const GALLERY = [
  {
    label: "Classroom",
    url: "https://images.unsplash.com/photo-1758270704534-fd9715bffc0e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHw0fHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBjYW1wdXMlMjBmcmllbmRzJTIwbGF1Z2hpbmd8ZW58MHx8fHwxNzk1NzA0MTkwfDA&ixlib=rb-4.1.0&q=85",
  },
  {
    label: "Group selfie",
    url: "https://images.unsplash.com/photo-1663162550974-aaf76bcdeedf?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBjYW1wdXMlMjBmcmllbmRzJTIwbGF1Z2hpbmd8ZW58MHx8fHwxNzk1NzA0MTkwfDA&ixlib=rb-4.1.0&q=85",
  },
  {
    label: "Lecture hall",
    url: "https://images.unsplash.com/photo-1758270704763-22072a90d3b6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHwyfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBjYW1wdXMlMjBmcmllbmRzJTIwbGF1Z2hpbmd8ZW58MHx8fHwxNzk1NzA0MTkwfDA&ixlib=rb-4.1.0&q=85",
  },
  {
    label: "Study group",
    url: "https://images.unsplash.com/photo-1762512346988-045f4d5ad2b3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzZ8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwc3R1ZGVudHMlMjBzdHVkeSUyMGdyb3VwJTIwbGlicmFyeXxlbnwwfHx8fDE3OTU3MDQwMDd8MA&ixlib=rb-4.1.0&q=85",
  },
];

function ShareDialog() {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState(GALLERY[0].url);
  const [tags, setTags] = useState("");

  const create = useMutation({
    mutationFn: () =>
      apiPost<Memory>("/memories", {
        title,
        caption,
        image_url: imageUrl,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 5),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] });
      toast.success("Memory pinned to the wall");
      setOpen(false);
      setTitle("");
      setCaption("");
      setTags("");
    },
    onError: () => toast.error("Could not save the memory — try again"),
  });

  const submit = () => {
    if (!title.trim()) {
      toast.error("Give the memory a title first");
      return;
    }
    create.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button data-testid="memories-share-button" />}>
        <Plus className="size-4" /> Share a memory
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Pin a class memory</DialogTitle>
          <DialogDescription>Moments fade — pin them. Fest wins, lab pranks, farewells, project demos.</DialogDescription>
        </DialogHeader>
        {isSignedIn ? (
          <div className="space-y-4" data-testid="memories-share-form">
            <div className="grid gap-1.5">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Farewell candle march"
                data-testid="memories-title-input"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Caption</Label>
              <Textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                placeholder="What made this one unforgettable?"
                data-testid="memories-caption-input"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Pick a photo</Label>
              <div className="flex flex-wrap gap-2" data-testid="memories-photo-picker">
                {GALLERY.map((g) => (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => setImageUrl(g.url)}
                    data-testid={`memories-photo-option-${g.label.toLowerCase().replace(/\s+/g, "-")}`}
                    className={cn(
                      "relative h-14 w-20 overflow-hidden rounded-lg border-2 transition-colors duration-200",
                      imageUrl === g.url ? "border-indigo-500" : "border-transparent hover:border-slate-600",
                    )}
                  >
                    <img src={g.url} alt={g.label} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Tags (comma separated)</Label>
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="farewell, sem6, friends"
                data-testid="memories-tags-input"
              />
            </div>
            <Button className="w-full" onClick={submit} disabled={create.isPending} data-testid="memories-share-submit">
              <Camera className="size-4" /> {create.isPending ? "Pinning…" : "Pin to the wall"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-slate-700 p-8 text-center" data-testid="memories-signin-gate">
            <Camera className="size-8 text-indigo-400" />
            <p className="text-sm text-muted-foreground">Sign in to pin memories — they carry your name on the wall.</p>
            <a href="/sign-in" data-testid="memories-signin-link" className={buttonVariants({ size: "sm" })}>
              Sign in
            </a>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function Memories() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["memories"],
    queryFn: () => apiGet<Memory[]>("/memories"),
  });

  const heart = useMutation({
    mutationFn: (id: string) => apiPost<{ hearts: number; hearted: boolean }>(`/memories/${id}/heart`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["memories"] }),
    onError: () => toast.error("Sign in to react to memories"),
  });

  const onHeart = (m: Memory) => {
    if (!userId) {
      toast.error("Sign in to heart a memory");
      return;
    }
    heart.mutate(m.id);
  };

  const hearted = (m: Memory) => !!userId && m.hearts.includes(userId);

  return (
    <div>
      <PageHeader
        overline="Class Memory System"
        title="The wall that remembers"
        subtitle="Campus moments, fest wins, lab pranks and farewells — the semester's highlight reel, kept by the people who lived it."
        action={<ShareDialog />}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-slate-800/60 bg-card/60" />
          ))}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="The wall is empty"
          hint="Pin the first memory — a photo, a caption, a moment worth keeping."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="columns-1 gap-6 md:columns-2 lg:columns-3"
          data-testid="memories-grid"
        >
          {data.map((m) => (
            <motion.div key={m.id} variants={fadeUpItem} className="mb-6 break-inside-avoid">
              <Card className="overflow-hidden border-slate-800 bg-[#111827] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10">
                <div className="relative">
                  <img src={m.image_url} alt={m.title} className="h-48 w-full object-cover" loading="lazy" />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#111827] to-transparent" />
                </div>
                <CardContent className="space-y-3 p-5" data-testid={`memory-card-${m.id}`}>
                  <div>
                    <h3 className="font-heading text-lg font-semibold">{m.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {m.author_name} · {timeAgo(m.created_at)}
                    </p>
                  </div>
                  {m.caption && <p className="text-sm leading-relaxed text-slate-300">{m.caption}</p>}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {m.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="text-[10px]">
                        <Tag className="size-2.5" /> {t}
                      </Badge>
                    ))}
                  </div>
                  <button
                    onClick={() => onHeart(m)}
                    data-testid={`memory-heart-${m.id}`}
                    aria-label={hearted(m) ? "Remove heart" : "Heart this memory"}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-200",
                      hearted(m)
                        ? "border-rose-500/60 bg-rose-500/15 text-rose-300"
                        : "border-slate-700 text-muted-foreground hover:border-rose-500/40 hover:text-rose-300",
                    )}
                  >
                    <Heart className={cn("size-3.5", hearted(m) && "fill-rose-400")} />
                    <span data-testid={`memory-hearts-${m.id}`}>{m.hearts.length}</span>
                  </button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
