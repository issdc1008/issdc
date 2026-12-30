import { useEffect, useState, type ReactElement } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AccessibilityTools } from "./components/AccessibilityTools";
import { useTheme } from "./lib/theme";
import { fetchCurrentUser } from "./lib/auth";
import { setSessionUser } from "./lib/sessionStore";
import { useSession } from "./lib/useSession";
import { ROLE_HOME } from "./lib/site";
import type { PortalRole } from "./data/portal";
import { ChatWidget } from "./components/ChatWidget";
import { SiteContentProvider } from "./lib/content";
import { PortalLayout } from "./components/portal/PortalLayout";
import { SiteLayout } from "./components/site/SiteLayout";
import { AboutPage } from "./pages/AboutPage";
import { AssistantPage } from "./pages/AssistantPage";
import { ContactPage } from "./pages/ContactPage";
import { CourseDetailPage } from "./pages/CourseDetailPage";
import { DataServicesPage } from "./pages/DataServicesPage";
import { DocumentsPage } from "./pages/DocumentsPage";
import { EventsPage } from "./pages/EventsPage";
import { GyaanPage } from "./pages/GyaanPage";
import { HomePage } from "./pages/HomePage";
import { LessonPage } from "./pages/LessonPage";
import { LoginPage } from "./pages/LoginPage";
import { MissionDetailPage } from "./pages/MissionDetailPage";
import { MissionsPage } from "./pages/MissionsPage";
import { NewsPage } from "./pages/NewsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ResearchPage } from "./pages/ResearchPage";
import { SearchPage } from "./pages/SearchPage";
import { VigyaanPage } from "./pages/VigyaanPage";
import { AdminDashboard } from "./pages/portal/AdminDashboard";
import { AdminSubmissionsPage } from "./pages/portal/AdminSubmissionsPage";
import { ApplicationsPage } from "./pages/portal/ApplicationsPage";
import { AuthorDashboard } from "./pages/portal/AuthorDashboard";
import { ContentPage } from "./pages/portal/ContentPage";
import { NotificationsPage } from "./pages/portal/NotificationsPage";
import { PortalAssistantPage } from "./pages/portal/PortalAssistantPage";
import { PortalCertificatePage } from "./pages/portal/PortalCertificatePage";
import { PortalIndexPage } from "./pages/portal/PortalIndexPage";
import { PortalLearningPage } from "./pages/portal/PortalLearningPage";
import { ScientistDashboard } from "./pages/portal/ScientistDashboard";
import { StudentDashboard } from "./pages/portal/StudentDashboard";

/** Signed-in users only see their own workspace. Guests are sent to sign in. */
function RoleGuard({ role, children }: { role: PortalRole; children: ReactElement }) {
  const session = useSession();
  if (!session) return <Navigate to={`/login?role=${role}`} replace />;
  if (session.role !== role) return <Navigate to={ROLE_HOME[session.role]} replace />;
  return children;
}

function RequireAuth({ children }: { children: ReactElement }) {
  const session = useSession();
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const sync = () =>
      fetchCurrentUser().then((user) => {
        if (active) setSessionUser(user);
      });
    sync().finally(() => {
      if (active) setReady(true);
    });
    const onFocus = () => {
      sync();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  if (!ready) {
    return (
      <div className="app-shell grid min-h-screen place-items-center" data-theme={theme}>
        <div className="flex flex-col items-center gap-3">
          <img src="/issdc/images/logos/Indian-Emblem-1X.png" alt="" className="h-10 w-auto opacity-80" />
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">Loading portal session…</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="app-shell" data-theme={theme}>
        <SiteContentProvider>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="missions" element={<MissionsPage />} />
              <Route path="missions/:slug" element={<MissionDetailPage />} />
              <Route path="data" element={<DataServicesPage />} />
              <Route path="gyaan" element={<GyaanPage />} />
              <Route path="gyaan/:slug" element={<CourseDetailPage />} />
              <Route path="gyaan/:slug/lessons/:lessonSlug" element={<LessonPage />} />
              <Route path="vigyaan" element={<VigyaanPage />} />
              <Route path="research" element={<ResearchPage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="events" element={<EventsPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="assistant" element={<AssistantPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            <Route path="portal" element={<PortalLayout />}>
              <Route index element={<PortalIndexPage />} />
              <Route
                path="student"
                element={
                  <RoleGuard role="student">
                    <StudentDashboard />
                  </RoleGuard>
                }
              />
              <Route
                path="author"
                element={
                  <RoleGuard role="author">
                    <AuthorDashboard />
                  </RoleGuard>
                }
              />
              <Route
                path="scientist"
                element={
                  <RoleGuard role="scientist">
                    <ScientistDashboard />
                  </RoleGuard>
                }
              />
              <Route
                path="admin"
                element={
                  <RoleGuard role="admin">
                    <AdminDashboard />
                  </RoleGuard>
                }
              />
              <Route
                path="learning"
                element={
                  <RoleGuard role="student">
                    <PortalLearningPage />
                  </RoleGuard>
                }
              />
              <Route
                path="learning/certificates/:id"
                element={
                  <RoleGuard role="student">
                    <PortalCertificatePage />
                  </RoleGuard>
                }
              />
              <Route
                path="applications"
                element={
                  <RequireAuth>
                    <ApplicationsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="notifications"
                element={
                  <RequireAuth>
                    <NotificationsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="content"
                element={
                  <RoleGuard role="admin">
                    <ContentPage />
                  </RoleGuard>
                }
              />
              <Route
                path="submissions"
                element={
                  <RoleGuard role="admin">
                    <AdminSubmissionsPage />
                  </RoleGuard>
                }
              />
              <Route
                path="assistant"
                element={
                  <RequireAuth>
                    <PortalAssistantPage />
                  </RequireAuth>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </SiteContentProvider>
      </div>

      <ChatWidget />
      <AccessibilityTools />
    </BrowserRouter>
  );
}
