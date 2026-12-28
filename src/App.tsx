import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GTMPageViewTracker } from "@/components/GTMPageViewTracker";
import { AuthProvider } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";
import Index from "./pages/Index";

// Lazy load non-critical routes (code splitting)
const Archive2026 = lazy(() => import("./pages/Archive2026"));
const NotFound = lazy(() => import("./pages/NotFound"));
const LoginPage = lazy(() => import("./pages/Login"));
const RegisterPage = lazy(() => import("./pages/Register"));
const Audience = lazy(() => import("./pages/Audience"));
const RadarAdmin = lazy(() => import("./pages/RadarAdmin"));
const AdminPage = lazy(() => import("./pages/Admin"));
const PizarraPage = lazy(() => import("./pages/Pizarra"));
const GoleadoresPage = lazy(() => import("./pages/Goleadores"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const BlogPage = lazy(() => import("./pages/Blog"));
const BlogPostPage = lazy(() => import("./pages/BlogPost"));
const RoundPage = lazy(() => import("./pages/RoundPage"));

const queryClient = new QueryClient();

// Wrapper that adds AuthProvider only for routes that need it
const WithAuth = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

// Loading fallback for lazy routes
const PageLoader = () => (
  <div className="h-full bg-background flex items-center justify-center">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <GTMPageViewTracker />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Main route - eagerly loaded for best FCP */}
            <Route path="/" element={<Index />} />

            <Route path="/2027" element={<Index />} />
            <Route path="/2027/radar" element={<Index />} />
            <Route path="/2027/radar/fuentes" element={<Index />} />
            <Route path="/2027/radar/ranking" element={<Index />} />
            <Route path="/2027/equipos/:slug" element={<Index />} />
            <Route path="/historico/2026" element={<Archive2026 />} />
            <Route path="/historico/2026/equipos/:slug" element={<TeamPage />} />
            <Route path="/historico/2026/apertura/:round" element={<RoundPage tournament="apertura" />} />
            <Route path="/historico/2026/clausura/:round" element={<RoundPage tournament="clausura" />} />

            {/* Public routes - lazy loaded */}
            <Route path="/pizarra" element={<PizarraPage />} />
            <Route path="/goleadores" element={<GoleadoresPage />} />
            <Route path="/equipos/:slug" element={<TeamPage />} />
            {/* One page per matchday, matching the pre-rendered HTML. Declared
                per tournament on purpose: React Router v6 has no partial path
                params, and a bare "/:a/:b" would swallow every unknown two-segment
                URL that should 404. */}
            <Route path="/apertura/:round" element={<RoundPage tournament="apertura" />} />
            <Route path="/clausura/:round" element={<RoundPage tournament="clausura" />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />

            {/* Auth routes - lazy loaded + wrapped with AuthProvider */}
            <Route path="/login" element={<WithAuth><LoginPage /></WithAuth>} />
            <Route path="/registro" element={<WithAuth><RegisterPage /></WithAuth>} />
            <Route path="/admin/audiencia" element={<WithAuth><Audience /></WithAuth>} />
            <Route path="/admin/radar" element={<WithAuth><RadarAdmin /></WithAuth>} />
            <Route path="/admin" element={<WithAuth><AdminPage /></WithAuth>} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
