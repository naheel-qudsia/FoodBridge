import type { ReactNode } from "react";
import AppHeader from "../components/navigation/AppHeader";

interface PublicLayoutProps {
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function PublicLayout({ onNavigate, children }: PublicLayoutProps) {
  return (
    <div className="landing-page">
      <AppHeader onNavigate={onNavigate} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="container site-footer-inner">
          <span>FoodBridge surplus food coordination platform</span>
          <span>Connecting local bakeries, kitchens, and supermarkets with community care</span>
        </div>
      </footer>
    </div>
  );
}
