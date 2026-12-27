
import { useState, type ReactNode } from "react";
import Button from "../components/common/Button";
import foodBridgeLogo from "../assets/images/foodbridge-logo.svg";
import "../styles/landing.css";

interface PublicLayoutProps {
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function PublicLayout({
  onNavigate,
  children,
}: PublicLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <div className="landing-page">
      <header className="site-header">
        <div className="container site-header-inner">

          {/* FoodBridge Logo */}
          <button
            type="button"
            className="site-brand"
            onClick={() => {
              closeMenu();
              onNavigate("/");
            }}
            aria-label="FoodBridge home"
          >
            <img
              src={foodBridgeLogo}
              alt="FoodBridge"
              className="site-brand-logo"
            />
          </button>

          {/* Main Navigation */}
          <nav
            id="site-mobile-nav"
            className={`site-nav${isMenuOpen ? " is-open" : ""}`}
            aria-label="Main navigation"
          >
            <a href="#how-it-works" onClick={closeMenu}>
              How it works
            </a>

            <a href="#for-businesses" onClick={closeMenu}>
              For businesses
            </a>

            <a href="#for-organizations" onClick={closeMenu}>
              For organizations
            </a>
          </nav>

          {/* Header Actions */}
          <div className="site-header-actions">

            <Button
              variant="pear"
              className="site-login-button"
              onClick={() => {
                closeMenu();
                onNavigate("/login");
              }}
            >
              Log in
            </Button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className="site-menu-toggle"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="site-mobile-nav"
              onClick={() => setIsMenuOpen((previous) => !previous)}
            >
              <span className="site-menu-icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>

          </div>
        </div>
      </header>

      {/* Page Content */}
      <main>
        {children}
      </main>

      {/* Footer */}
 
    </div>
  );
}
