import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { MdxProvider } from "./components/mdx-provider.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MdxProvider>
      <App />
    </MdxProvider>
  </StrictMode>
)
