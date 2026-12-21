
import { useState } from "react";
import { AuthProvider } from "./app/providers/AuthProvider";
// import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";

function AppContent() {
  const [currentPage, setCurrentPage] = useState(
    window.location.pathname
  );

  function navigate(path: string) {
    window.history.pushState({}, "", path);
    setCurrentPage(path);
  }

  window.onpopstate = () => {
    setCurrentPage(window.location.pathname);
  };

  if (currentPage === "/register") {
    return <RegisterPage onNavigate={navigate} />;
  }

  // return <LoginPage onNavigate={navigate} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
