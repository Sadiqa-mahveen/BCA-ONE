import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiGet, apiPost } from "@/lib/api";
import type { Bookmark as BookmarkType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function useBookmarks() {
  const { isSignedIn } = useAuth();
  return useQuery({
    queryKey: ["me", "bookmarks"],
    queryFn: () => apiGet<BookmarkType[]>("/me/bookmarks"),
    enabled: !!isSignedIn,
  });
}

export function useIsBookmarked(itemId: string): boolean {
  const { data } = useBookmarks();
  return !!data?.some((b) => b.item_id === itemId);
}

export function BookmarkButton({
  itemId,
  itemType,
  title,
  subtitle,
  testid,
  className,
}: {
  itemId: string;
  itemType: string;
  title: string;
  subtitle?: string;
  testid: string;
  className?: string;
}) {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const marked = useIsBookmarked(itemId);

  const toggle = useMutation({
    mutationFn: () =>
      apiPost<{ bookmarked: boolean }>("/me/bookmarks/toggle", {
        item_id: itemId,
        item_type: itemType,
        title,
        subtitle: subtitle ?? "",
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["me", "bookmarks"] });
      toast.success(res.bookmarked ? "Saved to My Study Desk" : "Removed from saved materials");
    },
    onError: () => toast.error("Could not update saved materials — try again"),
  });

  const onClick = () => {
    if (!isSignedIn) {
      toast.error("Sign in to save materials to your study desk");
      return;
    }
    toggle.mutate();
  };

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={onClick}
      data-testid={testid}
      aria-label={marked ? "Remove bookmark" : "Save bookmark"}
      className={cn("shrink-0", className)}
    >
      <Bookmark className={cn("size-4", marked && "fill-amber-400 text-amber-400")} />
    </Button>
  );
}
