import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";
import { dark } from "@clerk/ui/themes";

// Brand Clerk here once: it styles sign-in, sign-up and the user menu.
// Dark app: start from Clerk's dark theme so "Continue with Google" stays readable,
// then layer the BCA CHAMPS indigo/slate palette on top.
const appearance = {
  theme: dark,
  variables: {
    colorPrimary: "#6366F1",
    colorPrimaryForeground: "#FFFFFF",
    colorBackground: "#111827",
    colorForeground: "#F1F5F9",
    colorInput: "#0B0F17",
    colorInputForeground: "#F1F5F9",
    colorBorder: "#1E293B",
    borderRadius: "0.75rem",
    fontFamily: "'Plus Jakarta Sans Variable', ui-sans-serif, sans-serif",
  },
  captcha: { theme: "dark" as const },
};

// Relative base — the Vite proxy forwards /api to the backend, so production keys need no rebuild.
const BACKEND_URL = "";

interface ClerkConfig {
  enabled: boolean;
  publishable_key: string;
  proxy_url: string;
}

// Starts Clerk from the backend's runtime config, so deploy's live keys need no rebuild.
// Must render inside <BrowserRouter> so Clerk navigates without reloading.
export default function ClerkAuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [config, setConfig] = useState<ClerkConfig | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  // Retries while the backend restarts (e.g. right after provisioning): the app's
  // Clerk components crash if they ever render without <ClerkProvider>.
  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/clerk/config`);
        const cfg = (await res.json()) as ClerkConfig;
        if (cfg.enabled) return cancelled || setConfig(cfg);
      } catch {}
      if (cancelled) return;
      if (attempt >= 20) return setUnavailable(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (unavailable)
    return (
      <p style={{ padding: 24 }}>
        Sign-in is unavailable right now. Refresh the page to try again.
      </p>
    );
  if (!config) return null;
  return (
    <ClerkProvider
      publishableKey={config.publishable_key}
      proxyUrl={config.proxy_url || undefined}
      appearance={appearance}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      afterSignOutUrl="/"
    >
      {children}
    </ClerkProvider>
  );
}
