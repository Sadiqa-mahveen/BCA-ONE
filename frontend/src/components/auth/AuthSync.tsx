import { useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { apiPost, setTokenGetter } from "@/lib/api";

/**
 * Bridges Clerk's auth state with the app's data layer:
 * - wires the per-request token getter used by lib/api.ts,
 * - syncs the Clerk profile (name/email) into the app database once per sign-in,
 * - clears the react-query cache on sign-out so the next account on this
 *   browser never sees the previous account's data.
 * Renders nothing.
 */
export function AuthSync() {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const queryClient = useQueryClient();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    setTokenGetter(isSignedIn ? getToken : null);
    if (isSignedIn) {
      wasSignedIn.current = true;
      const name = user?.fullName ?? "";
      const email = user?.primaryEmailAddress?.emailAddress ?? "";
      apiPost("/me/sync", { name, email }).catch(() => undefined);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    } else if (wasSignedIn.current) {
      wasSignedIn.current = false;
      queryClient.clear();
    }
  }, [isSignedIn, getToken, user, queryClient]);

  return null;
}
