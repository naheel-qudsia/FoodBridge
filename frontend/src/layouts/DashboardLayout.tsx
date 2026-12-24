import { useState, type ReactNode } from "react";
import { getNavItemsForRole } from "../app/routes";
import AppHeader from "../components/navigation/AppHeader";
import DashboardSidebar from "../components/navigation/DashboardSidebar";
import { useAuth } from "../hooks/useAuth";
import "../styles/dashboard.css";

interface DashboardLayoutProps {
  title: string;
  activePath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function DashboardLayout({
  title,
  activePath,
  onNavigate,
  children,
}: DashboardLayoutProps) {
  const { currentUser, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!currentUser) {
    return null;
  }

  const navItems = getNavItemsForRole(currentUser.role);

  async function handleSignOut() {
    try {
      await logout();
    } finally {
      onNavigate("/login");
    }
  }

  return (
    <div className="dash-shell">
      <DashboardSidebar
        user={currentUser}
        items={navItems}
        activePath={activePath}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={onNavigate}
        onSignOut={handleSignOut}
      />

      <div className="dash-main">
        <AppHeader
          title={title}
          user={currentUser}
          onOpenMenu={() => setSidebarOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
