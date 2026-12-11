import { useEffect, type ReactElement } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AccessibilityTools } from "./components/AccessibilityTools";
import { useTheme } from "./lib/theme";
import { fetchCurrentUser } from "./lib/auth";
import { setSessionUser } from "./lib/sessionStore";
import { useDemoSession } from "./lib/useDemoSession";
import { ROLE_HOME } from "./lib/site";
import type { PortalRole } from "./data/portal";
import { ChatWidget } from "./components/ChatWidget";
import { PortalLayout } from "./components/portal/PortalLayout";
import { SiteLayout } from "./components/site/SiteLayout";
import { AboutPage } from "./pages/AboutPage";
import { AssistantPage } from "./pages/AssistantPage";
import { ContactPage } from "./pages/ContactPage";
import { DataServicesPage } from "./pages/DataServicesPage";
import { DocumentsPage } from "./pages/DocumentsPage";
import { EventsPage } from "./pages/EventsPage";
import { GyaanPage } from "./pages/GyaanPage";
import { HomePage } from "./pages/HomePage";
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
import { ApplicationsPage } from "./pages/portal/ApplicationsPage";
import { AuthorDashboard } from "./pages/portal/AuthorDashboard";
import { ContentPage } from "./pages/portal/ContentPage";
import { NotificationsPage } from "./pages/portal/NotificationsPage";
import { PortalAssistantPage } from "./pages/portal/PortalAssistantPage";
import { PortalIndexPage } from "./pages/portal/PortalIndexPage";
import { ScientistDashboard } from "./pages/portal/ScientistDashboard";
import { StudentDashboard } from "./pages/portal/StudentDashboard";

/** Signed-in users only see their own workspace; guests may preview any route. */
function RoleGuard({ role, children }: { role: PortalRole; children: ReactElement }) {
  const session = useDemoSession();
  if (session && session.role !== role) return <Navigate to={ROLE_HOME[session.role]} replace />;
  return children;
}

export default function App() {
  const { theme } = useTheme();

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((user) => {
      if (active) setSessionUser(user);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <HashRouter>
      <div className="app-shell" data-theme={theme}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="missions" element={<MissionsPage />} />
          <Route path="missions/:slug" element={<MissionDetailPage />} />
          <Route path="data" element={<DataServicesPage />} />
          <Route path="gyaan" element={<GyaanPage />} />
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
          <Route path="student" element={<RoleGuard role="student"><StudentDashboard /></RoleGuard>} />
          <Route path="author" element={<RoleGuard role="author"><AuthorDashboard /></RoleGuard>} />
          <Route path="scientist" element={<RoleGuard role="scientist"><ScientistDashboard /></RoleGuard>} />
          <Route path="admin" element={<RoleGuard role="admin"><AdminDashboard /></RoleGuard>} />
          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="content" element={<ContentPage />} />
          <Route path="assistant" element={<PortalAssistantPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      </div>

      <ChatWidget />
      <AccessibilityTools />
    </HashRouter>
  );
}
