import { NavLink, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import SignIn from "@/screens/SignIn";
import Chat from "@/screens/Chat";
import DocumentView from "@/screens/DocumentView";
import Documents from "@/screens/Documents";
import AdminUsers from "@/screens/AdminUsers";
import AuditLog from "@/screens/AuditLog";
import { getSessionToken } from "@/lib/api";

// Guards chat and document pages (US-009, AC-017): without a session token the
// visitor is sent to sign in first, instead of the page they asked for.
function RequireAuth() {
  const location = useLocation();
  if (!getSessionToken()) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"NEW RAG CHATBOT"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/chat" className={navLinkClass}>
            {"Chat"}
          </NavLink>
          <NavLink to="/document-view" className={navLinkClass}>
            {"Source Document"}
          </NavLink>
          <NavLink to="/documents" className={navLinkClass}>
            {"Documents"}
          </NavLink>
          <NavLink to="/admin-users" className={navLinkClass}>
            {"Users & Roles"}
          </NavLink>
          <NavLink to="/audit-log" className={navLinkClass}>
            {"Audit Log"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route element={<RequireAuth />}>
        <Route element={<Shell />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/document-view" element={<DocumentView />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/admin-users" element={<AdminUsers />} />
          <Route path="/audit-log" element={<AuditLog />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}
