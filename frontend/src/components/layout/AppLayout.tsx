import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import {
  Bell,
  BookOpen,
  Camera,
  ChevronDown,
  Code2,
  FileText,
  FlaskConical,
  GraduationCap,
  LayoutGrid,
  Menu,
  MessageSquare,
  Terminal,
  UserCheck,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toaster } from "@/components/ui/sonner";
import { AuthSync } from "@/components/auth/AuthSync";
import { cn } from "@/lib/utils";

const NAV_MAIN = [
  { to: "/", label: "Overview", icon: LayoutGrid, end: true, testid: "nav-overview" },
  { to: "/library", label: "Library", icon: BookOpen, end: false, testid: "nav-library" },
  { to: "/papers", label: "PYQ Papers", icon: FileText, end: false, testid: "nav-papers" },
  { to: "/syllabus", label: "Syllabus", icon: GraduationCap, end: false, testid: "nav-syllabus" },
  { to: "/paths", label: "Learning Paths", icon: Terminal, end: false, testid: "nav-paths" },
  { to: "/lab", label: "Lab & Viva", icon: FlaskConical, end: false, testid: "nav-lab" },
  { to: "/code-hub", label: "Code Hub", icon: Code2, end: false, testid: "nav-code-hub" },
  { to: "/updates", label: "Updates", icon: Bell, end: false, testid: "nav-updates" },
];

const NAV_MORE = [
  { to: "/community", label: "BCA Community", icon: MessageSquare, testid: "nav-more-community" },
  { to: "/memories", label: "Class Memories", icon: Camera, testid: "nav-more-memories" },
];

function NavItem({
  to,
  label,
  end,
  testid,
  onNavigate,
  icon: Icon,
}: {
  to: string;
  label: string;
  end?: boolean;
  testid: string;
  onNavigate?: () => void;
  icon?: typeof Bell;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      data-testid={testid}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-200",
          isActive ? "bg-primary/15 text-white" : "text-muted-foreground hover:bg-white/5 hover:text-white",
        )
      }
    >
      {Icon && <Icon className="size-4" />}
      {label}
    </NavLink>
  );
}

function Logo() {
  return (
    <Link to="/" data-testid="nav-logo" className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/25">
        <GraduationCap className="size-5 text-white" />
      </span>
      <span className="font-heading text-lg font-semibold tracking-tight text-white">
        BCA <span className="text-gradient">CHAMPS</span>
      </span>
    </Link>
  );
}

export default function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // New page → start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-svh flex-col">
      <AuthSync />
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          {/* mobile nav */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="nav-mobile-trigger"
                  aria-label="Open navigation"
                  className="xl:hidden"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 overflow-y-auto">
              <SheetTitle>
                <Logo />
              </SheetTitle>
              <nav className="mt-2 flex flex-col gap-1 pb-6" data-testid="nav-mobile">
                {NAV_MAIN.map((item) => (
                  <NavItem key={item.to} {...item} onNavigate={() => setMobileOpen(false)} />
                ))}
                <div className="my-2 border-t border-slate-800" />
                {NAV_MORE.map((item) => (
                  <NavItem key={item.to} {...item} end={false} onNavigate={() => setMobileOpen(false)} />
                ))}
                <NavItem
                  to="/dashboard"
                  label="My Study Desk"
                  icon={UserCheck}
                  end={false}
                  testid="nav-mobile-dashboard"
                  onNavigate={() => setMobileOpen(false)}
                />
              </nav>
            </SheetContent>
          </Sheet>

          <Logo />

          {/* desktop nav */}
          <nav className="ml-4 hidden flex-1 items-center gap-0.5 xl:flex" data-testid="nav-desktop">
            {NAV_MAIN.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="sm" data-testid="nav-more-trigger" className="text-muted-foreground">
                    More <ChevronDown className="size-3.5" />
                  </Button>
                }
              />
              <DropdownMenuContent align="start">
                {NAV_MORE.map((item) => (
                  <DropdownMenuItem key={item.to} render={<Link to={item.to} data-testid={item.testid} />}>
                    <item.icon className="size-4 text-muted-foreground" /> {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="mr-1 hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400 sm:flex">
              <span className="live-dot size-1.5 rounded-full bg-emerald-400" />
              Live
            </span>
            <Link
              to="/dashboard"
              data-testid="nav-dashboard"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              <UserCheck className="size-4" />
              <span className="hidden sm:inline">My Study Desk</span>
              <span className="sm:hidden">Desk</span>
            </Link>
            {/* sign-out is handled inside Clerk's UserButton, which routes to / after sign-out */}
            <Show when="signed-in">
              <UserButton data-testid="header-user-button" />
            </Show>
            <Show when="signed-out">
              <Link
                to="/sign-in"
                data-testid="header-sign-in-link"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Sign in
              </Link>
            </Show>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0B0F17]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              The all-in-one academic home for BCA students — library, papers, syllabus, labs, learning paths,
              community and your personal study desk, in one premium place.
            </p>
          </div>
          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Explore</p>
            <ul className="mt-4 space-y-2 text-sm">
              {NAV_MAIN.slice(1, 6).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-muted-foreground transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Campus</p>
            <ul className="mt-4 space-y-2 text-sm">
              {NAV_MORE.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-muted-foreground transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/dashboard" className="text-muted-foreground transition-colors hover:text-white">
                  My Study Desk
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-5 text-center text-xs text-muted-foreground">
          BCA CHAMPS — built for BCA students, by students who stayed up late. © 2025
        </div>
      </footer>

      <Toaster />
    </div>
  );
}
