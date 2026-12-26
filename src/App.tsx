import { useCallback, useEffect, useRef, useState } from "react";
import { AuthProvider } from "./app/providers/AuthProvider";
import AppRoutes from "./app/routes";

function AppShell() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const p = (window.location.pathname + window.location.search);
    return p && p !== "/" ? p : "/";
  });
  const [activeChatRequestId, setActiveChatRequestId] = useState<number | null>(null);

  useEffect(() => {
    function onPopState() {
      setCurrentPath((window.location.pathname + window.location.search) || "/");
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const previousPath = useRef(currentPath);
  useEffect(() => {
    if (previousPath.current === currentPath) return;
    previousPath.current = currentPath;
    const frame = requestAnimationFrame(() => document.getElementById("main-content")?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [currentPath]);

  const navigate = useCallback((path: string) => {
    setCurrentPath(path);
    if ((window.location.pathname + window.location.search) !== path) {
      window.history.pushState({}, "", path);
    }
    window.scrollTo({ top: 0 });
  }, []);

  const openChat = useCallback(
    (requestId: number) => {
      setActiveChatRequestId(requestId);
      navigate("/messages");
    },
    [navigate]
  );

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        const main = document.getElementById("main-content");
        if (main) { event.preventDefault(); main.focus(); main.scrollIntoView({ block: "start" }); }
      }}>Skip to main content</a>
      <AppRoutes
        currentPath={currentPath}
        activeChatRequestId={activeChatRequestId}
        onNavigate={navigate}
        onOpenChat={openChat}
      />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
