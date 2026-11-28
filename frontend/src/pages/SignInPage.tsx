import { Link } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { BookOpen, GraduationCap, MessageSquare } from "lucide-react";

// Clerk owns the whole sign-in flow; this page just frames it in the BCA CHAMPS brand.
// The side panel is hidden below lg so the form gets full width on phones and in the
// preview panel.
export default function SignInPage() {
  return (
    <div className="flex min-h-svh bg-[#0B0F17]">
      <div className="relative hidden flex-1 overflow-hidden lg:flex lg:w-1/2">
        <img
          src="https://images.unsplash.com/photo-1534665482403-a909d0d97c67?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwyfHxjb21wdXRlciUyMHNjaWVuY2UlMjBzdHVkZW50JTIwcHJvZ3JhbW1pbmclMjBsYXB0b3B8ZW58MHx8fHwxNzk1NzA0MDA3fDA&ixlib=rb-4.1.0&q=85"
          alt="Student coding at night"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/70 to-[#0B0F17]/30" />
        <div className="relative flex flex-col justify-end gap-5 p-12">
          <p className="font-heading text-4xl font-semibold tracking-tight text-white">
            Welcome back to <span className="text-gradient">BCA CHAMPS</span>
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <BookOpen className="size-4 text-indigo-400" /> Your saved materials, right where you left them
            </li>
            <li className="flex items-center gap-2">
              <GraduationCap className="size-4 text-indigo-400" /> Progress across every learning track
            </li>
            <li className="flex items-center gap-2">
              <MessageSquare className="size-4 text-indigo-400" /> Your doubts and answers in the community
            </li>
          </ul>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          <Link to="/" data-testid="signin-back-link" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-white">
            ← Back to BCA CHAMPS
          </Link>
          <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
        </div>
      </div>
    </div>
  );
}
