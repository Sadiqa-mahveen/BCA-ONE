import { Routes, Route } from "react-router-dom";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import AppLayout from "@/components/layout/AppLayout";
import Home from "@/pages/Home";
import Library from "@/pages/Library";
import Papers from "@/pages/Papers";
import Syllabus from "@/pages/Syllabus";
import Paths from "@/pages/Paths";
import PathDetail from "@/pages/PathDetail";
import Practicals from "@/pages/Practicals";
import CodeHub from "@/pages/CodeHub";
import Updates from "@/pages/Updates";
import Community from "@/pages/Community";
import Memories from "@/pages/Memories";
import Dashboard from "@/pages/Dashboard";
import SignInPage from "@/pages/SignIn";
import SignUpPage from "@/pages/SignUp";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx,
// and ClerkAuthProvider starts Clerk from the backend's runtime config.
export default function App() {
  return (
    <ClerkAuthProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/papers" element={<Papers />} />
          <Route path="/syllabus" element={<Syllabus />} />
          <Route path="/paths" element={<Paths />} />
          <Route path="/paths/:slug" element={<PathDetail />} />
          <Route path="/lab" element={<Practicals />} />
          <Route path="/code-hub" element={<CodeHub />} />
          <Route path="/updates" element={<Updates />} />
          <Route path="/community" element={<Community />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        {/* Clerk sub-steps route under these paths — keep the /* */}
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />
      </Routes>
    </ClerkAuthProvider>
  );
}
