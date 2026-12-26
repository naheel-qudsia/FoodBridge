import BrandMark from "../brand/BrandMark";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Button from "../common/Button";

type SectionId = "how-it-works" | "for-businesses" | "for-organizations";
const sectionIds: SectionId[] = ["how-it-works", "for-businesses", "for-organizations"];

interface AppHeaderProps {
  onNavigate: (path: string) => void;
}

export default function AppHeader({ onNavigate }: AppHeaderProps) {
  const { currentUser, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const scrollingTo = useRef<SectionId | null>(null);
  const settleTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (scrollingTo.current) return;
      const header = document.querySelector<HTMLElement>(".site-header");
      const top = header && getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().bottom : 0;
      const probe = top + (window.innerHeight - top) * 0.42;
      const visible = sectionIds.filter(id => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= probe && rect.bottom >= probe;
      });
      // Side-by-side cards share a vertical range: retain the explicitly selected partner.
      setActiveSection(previous => previous && visible.includes(previous) ? previous : visible[0] ?? null);
    };
    const onScroll = () => {
      if (scrollingTo.current) {
        window.clearTimeout(settleTimer.current);
        settleTimer.current = window.setTimeout(() => { scrollingTo.current = null; }, 180);
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const onHashChange = () => {
      const id = sectionIds.find(value => `#${value}` === window.location.hash);
      if (id) selectSection(id);
      else update();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", onHashChange);
    onHashChange();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  function selectSection(id: SectionId) {
    scrollingTo.current = id;
    setActiveSection(id);
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => { scrollingTo.current = null; }, 700);
  }

  function navigateSection(id: SectionId) {
    selectSection(id);
    setMenuOpen(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }
  return (
    <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape" && menuOpen) { setMenuOpen(false); toggleRef.current?.focus(); } }}>
      <div className="site-header-inner">
        <button
          type="button"
          className="brand"
          onClick={() => { setActiveSection(null); scrollingTo.current = null; window.clearTimeout(settleTimer.current); if (window.location.hash) window.history.pushState(null, "", "/"); onNavigate("/"); }}
          aria-label="FoodBridge home"
        >
          <BrandMark />
          <span>FoodBridge</span>
        </button>

        <button type="button" ref={toggleRef} className="mobile-nav-toggle" aria-expanded={menuOpen} aria-controls="public-navigation" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <nav id="public-navigation" className={`site-nav ${menuOpen ? "is-open" : ""}`} aria-label="Primary navigation" onClick={() => setMenuOpen(false)}>
          <a href="#how-it-works" aria-current={activeSection === "how-it-works" ? "location" : undefined} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); if (window.location.hash !== "#how-it-works") window.history.pushState(null, "", "#how-it-works"); navigateSection("how-it-works"); }}>How it works</a>
          <a href="#for-businesses" aria-current={activeSection === "for-businesses" ? "location" : undefined} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); if (window.location.hash !== "#for-businesses") window.history.pushState(null, "", "#for-businesses"); navigateSection("for-businesses"); }}>For businesses</a>
          <a href="#for-organizations" aria-current={activeSection === "for-organizations" ? "location" : undefined} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); if (window.location.hash !== "#for-organizations") window.history.pushState(null, "", "#for-organizations"); navigateSection("for-organizations"); }}>For NGOs</a>
        </nav>

        <div className="header-actions">
          {currentUser && currentUser.accountStatus === "active" ? (
            <>
              <Button variant="outline" size="sm" onClick={() => onNavigate("/dashboard")}>
                Open workspace
              </Button>
              <Button
                variant="quiet"
                size="sm"
                onClick={async () => {
                  await logout();
                  onNavigate("/");
                }}
              >
                Sign out
              </Button>
            </>
          ) : currentUser ? (
            <Button variant="outline" size="sm" onClick={() => onNavigate("/login")}>View account status</Button>
          ) : (
            <>
              <Button variant="quiet" size="sm" onClick={() => onNavigate("/login")}>
                Log in
              </Button>
              <Button variant="basil" size="sm" onClick={() => onNavigate("/register")}>
                Create account
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
