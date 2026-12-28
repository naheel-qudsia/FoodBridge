
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import faviconUrl from "./assets/images/foodbridge-icon.svg";

import "./styles/variables.css";
import "./styles/global.css";
import "./styles/auth.css";
import "./styles/dashboard.css";
import "./styles/profile.css";

import App from "./App";

// Set the FoodBridge favicon
const faviconLink = document.createElement("link");

faviconLink.rel = "icon";
faviconLink.type = "image/svg+xml";
faviconLink.href = faviconUrl;

document.head.appendChild(faviconLink);

// Render application
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
