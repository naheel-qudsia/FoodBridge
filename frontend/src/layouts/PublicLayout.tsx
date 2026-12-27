import type { ReactNode } from "react";
import Button from "../components/common/Button";
import "../styles/landing.css";

interface PublicLayoutProps {
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function PublicLayout({ onNavigate, children }: PublicLayoutProps) {
  return (
    <div className="landing-page">
      <header className="site-header">
        <div className="container site-header-inner">
          <strong>FoodBridge</strong>
          <nav className="site-nav" aria-label="Page sections">
            <a href="#how-it-works">How it works</a>
            <a href="#for-businesses">For businesses</a>
            <a href="#for-organizations">For organizations</a>
          </nav>
          <Button variant="outline" onClick={() => onNavigate("/login")}>Log in</Button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="container">FoodBridge surplus food coordination platform</div>
      </footer>
    </div>
  );
}