import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./app/globals.css";

import QueryClientProviderContainer from "@/provider/api";
import { ProviderContainer } from "@/provider";
import { AppRouter } from "@/router";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProviderContainer>
      <ProviderContainer>
        <AppRouter />
      </ProviderContainer>
    </QueryClientProviderContainer>
  </StrictMode>,
);
