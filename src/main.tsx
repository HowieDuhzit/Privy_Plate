import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import App from "./App.tsx"
import "./index.css"
import { PrivyAuthProvider } from "@/lib/privy"

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrivyAuthProvider>
      <App />
    </PrivyAuthProvider>
  </StrictMode>
)
