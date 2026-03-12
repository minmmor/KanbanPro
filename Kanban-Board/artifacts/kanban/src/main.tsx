import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setupApiInterceptor } from "./lib/api-setup";
import App from "./App.tsx";
import "./index.css";

// Setup global fetch interceptor to handle JWT tokens automatically
setupApiInterceptor();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
