import { Leaf } from "lucide-react";
import type { ReactNode } from "react";
import "../styles/auth.css";
interface AuthLayoutProps {
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function AuthLayout({ onNavigate, children }: AuthLayoutProps) {
  return (
    <div className="auth-shell">
      <div className="auth-form-column">
        <div className="auth-topbar">
          <button
            type="button"
            className="brand"
            onClick={() => onNavigate("/")}
            aria-label="Back to FoodBridge home"
          >
            <span className="brand-mark" aria-hidden="true">
              <Leaf size={17} strokeWidth={2.2} />
            </span>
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
      </div>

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
