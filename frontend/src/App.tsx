import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { usePortfolio } from "./hooks/usePortfolio";
import { track } from "./lib/analytics";
import { HomePage } from "./pages/HomePage";
import { WorkPage } from "./pages/WorkPage";
import { CaseStudyPage } from "./pages/CaseStudyPage";
import { ExperiencePage } from "./pages/ExperiencePage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { LoginPage } from "./admin/LoginPage";
import { RegisterPage } from "./admin/RegisterPage";
import {
  getToken,
  me,
  refreshSession,
  registrationStatus,
  setToken,
} from "./admin/api";
import type { AuthUser } from "./admin/shared/types";
import { DashboardPage } from "./admin/DashboardPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

function PageTracker() {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    track({ eventType: "page_view", path: location.pathname });
    document.title =
      location.pathname === "/"
        ? "Debbie Akomolafe | Content Strategist"
        : `Debbie Akomolafe${location.pathname.replace(/\//g, " · ")}`;
  }, [location.pathname]);
  return null;
}

function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!getToken()) {
          const refreshed = await refreshSession();
          setToken(refreshed.accessToken);
        }
        const res = await me();
        if (!cancelled) setUser(res.user);
      } catch {
        try {
          const refreshed = await refreshSession();
          setToken(refreshed.accessToken);
          const res = await me();
          if (!cancelled) setUser(res.user);
        } catch {
          setToken(null);
          if (!cancelled) setUser(null);
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (checking) {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          color: "#5C635F",
        }}
      >
        Checking session…
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

function PortfolioApp() {
  const { data, loading, error } = usePortfolio();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-neutral-600">
        Loading portfolio…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen grid place-items-center p-8 text-center space-y-3">
        <p className="text-accent-900 font-medium">Could not load portfolio.</p>
        <p className="text-neutral-600 max-w-md">
          {error || "Unknown error"}. Make sure the API is running on port 4000.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header settings={data.settings} navigation={data.navigation} />
      <main className="flex-1 pt-[92px]">
        <Routes>
          <Route path="/" element={<HomePage data={data} />} />
          <Route
            path="/work"
            element={
              <WorkPage projects={data.projects} settings={data.settings} />
            }
          />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route
            path="/experience"
            element={
              <ExperiencePage
                items={data.experience}
                settings={data.settings}
              />
            }
          />
          <Route
            path="/about"
            element={
              <AboutPage
                settings={data.settings}
                leadership={data.leadership}
                proofPoints={data.proofPoints}
              />
            }
          />
          <Route
            path="/contact"
            element={<ContactPage settings={data.settings} />}
          />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer settings={data.settings} />
    </div>
  );
}

function RegisterGate() {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    registrationStatus()
      .then((s) => setOpen(s.open))
      .catch(() => setOpen(false));
  }, []);

  if (open === null) {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          color: "#5C635F",
        }}
      >
        Checking…
      </div>
    );
  }

  if (!open) return <Navigate to="/admin/login" replace />;
  return <RegisterPage />;
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <>
      <ScrollToTop />
      <PageTracker />
      {isAdmin ? (
        <Routes>
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin/register" element={<RegisterGate />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedAdmin>
                <DashboardPage />
              </ProtectedAdmin>
            }
          />
        </Routes>
      ) : (
        <PortfolioApp />
      )}
    </>
  );
}
