import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/variables.css";
import "./styles/global.css";
import "./styles/auth.css";
import "./styles/dashboard.css";
import "./styles/responsive-accessibility.css";
import "./styles/landing-revamp.css";
import "./styles/browse-donations.css";
import "./styles/listing-details.css";
import "./styles/brand-motion.css";
import "./styles/admin-listing-monitoring.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
