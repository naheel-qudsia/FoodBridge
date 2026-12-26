import BrandMark from "../components/brand/BrandMark";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function AuthLayout({ onNavigate, children }: AuthLayoutProps) {
  return (
    <div className="auth-shell">
      <main id="main-content" tabIndex={-1} className="auth-form-column">
        <div className="auth-topbar">
          <button
            type="button"
            className="brand"
            onClick={() => onNavigate("/")}
            aria-label="Back to FoodBridge home"
          >
            <BrandMark />
            <span>FoodBridge</span>
          </button>

          <button
            type="button"
            className="text-link"
            style={{ background: "none", border: 0, padding: 0 }}
            onClick={() => onNavigate("/")}
          >
            Back to overview
          </button>
        </div>

        {children}
      </main>

      <aside className="auth-aside" aria-label="About FoodBridge">
        <div className="auth-aside-photo">
          <img
            src="/images/auth-panel.jpg"
            alt="Artisan loaves packed into kraft crates for evening community pickup"
          />
        </div>
        <h2>Good food delivered while it is still fresh tonight</h2>
        <p>
          Businesses list surplus bread, prepared trays, produce, and chilled goods with a clear
          pickup deadline. Verified community organizations reserve what they can distribute and
          confirm handover on arrival.
        </p>
      </aside>
    </div>
  );
}
