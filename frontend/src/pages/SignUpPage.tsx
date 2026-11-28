import { Link } from "react-router-dom";
import { SignUp } from "@clerk/react";
import { Camera, FileText, Terminal } from "lucide-react";

// Clerk owns the whole sign-up flow; this page frames it in the BCA CHAMPS brand.
export default function SignUpPage() {
  return (
    <div className="flex min-h-svh bg-[#0B0F17]">
      <div className="relative hidden flex-1 overflow-hidden lg:flex lg:w-1/2">
        <img
          src="https://images.unsplash.com/photo-1762512346988-045f4d5ad2b3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzZ8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwc3R1ZGVudHMlMjBzdHVkeSUyMGdyb3VwJTIwbGlicmFyeXxlbnwwfHx8fDE3OTU3MDQwMDd8MA&ixlib=rb-4.1.0&q=85"
          alt="Students studying together"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/70 to-[#0B0F17]/30" />
        <div className="relative flex flex-col justify-end gap-5 p-12">
          <p className="font-heading text-4xl font-semibold tracking-tight text-white">
            Join the <span className="text-gradient">champions</span>
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <FileText className="size-4 text-amber-400" /> Every PYQ paper and note, all six semesters
            </li>
            <li className="flex items-center gap-2">
              <Terminal className="size-4 text-emerald-400" /> Track progress on seven coding paths
            </li>
            <li className="flex items-center gap-2">
              <Camera className="size-4 text-rose-400" /> Pin the memories that make it worth it
            </li>
          </ul>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          <Link to="/" data-testid="signup-back-link" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-white">
            ← Back to BCA CHAMPS
          </Link>
          <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
        </div>
      </div>
    </div>
  );
}
