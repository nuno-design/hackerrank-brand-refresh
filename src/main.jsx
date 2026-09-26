import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BRAND_BLOCK_RATIO } from "./brandGeometry";

document.documentElement.style.setProperty("--brand-block-ratio", String(BRAND_BLOCK_RATIO));

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
