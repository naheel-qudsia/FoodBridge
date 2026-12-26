import type { ReactNode } from "react";
import DashboardSidebar, { type SidebarNavItem } from "../components/navigation/DashboardSidebar";
import { useAuth } from "../hooks/useAuth";

interface DashboardLayoutProps {
  currentPath: string;
  navItems: SidebarNavItem[];
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function DashboardLayout({
  currentPath,
  navItems,
  title,
  subtitle,
  headerActions,
  onNavigate,
  children,
}: DashboardLayoutProps) {
  const { logout } = useAuth();

  return (
    <div className="dashboard-shell">
      <DashboardSidebar
        currentPath={currentPath}
        navItems={navItems}
        onNavigate={onNavigate}
        onLogout={async () => {
          await logout();
          onNavigate("/");
        }}
      />

      <main id="main-content" tabIndex={-1} className="dashboard-main">
        <header className="dash-header">
          <div>
            {subtitle && <span className="dash-subtitle">{subtitle}</span>}
            <h1>{title}</h1>
          </div>
          {headerActions && <div className="dash-header-actions">{headerActions}</div>}
        </header>

        {children}
      </main>
    </div>
  );
}
