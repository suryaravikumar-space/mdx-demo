import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom"
import Overview from "./pages/overview.mdx"
import EmbeddedDocs from "./pages/embedded-docs.mdx"
import Pipeline from "./pages/pipeline.mdx"
import ApiReference from "./pages/api-reference.mdx"
import Architecture from "./pages/architecture.mdx"
import Setup from "./pages/setup.mdx"
import Media from "./pages/media.mdx"
import AiDocs from "./pages/ai-docs"
import AiGenerate from "./pages/ai-generate"
import Compliance from "./pages/compliance.mdx"
import Trigonometry from "./pages/trigonometry.mdx"
import Test from "./pages/test.mdx"

function Layout({ children }: { children: React.ReactNode }) {
  const link = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium"
      : "px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent text-sm font-medium transition-colors"

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "hsl(var(--background))", color: "hsl(var(--foreground))" }}>
      <header style={{ borderBottom: "1px solid hsl(var(--border))", backgroundColor: "hsl(var(--background))" }}>
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-1 flex-wrap">
          <div className="flex items-center gap-2 mr-4">
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              fontSize: "13px", fontWeight: 700, letterSpacing: "0.02em",
              color: "hsl(var(--foreground))"
            }}>
              <span style={{
                width: 8, height: 8, borderRadius: "50%",
                backgroundColor: "hsl(222.2 47.4% 11.2%)", display: "inline-block"
              }} />
              DocOps Platform
            </span>
          </div>
          <NavLink to="/" end className={link}>Overview</NavLink>
          <NavLink to="/embedded" className={link}>Embedded Docs</NavLink>
          <NavLink to="/pipeline" className={link}>Pipeline</NavLink>
          <NavLink to="/api-reference" className={link}>API Reference</NavLink>
          <NavLink to="/architecture" className={link}>Architecture</NavLink>
          <NavLink to="/setup" className={link}>Setup Guide</NavLink>
          <NavLink to="/media" className={link}>Media</NavLink>
          <NavLink to="/ai-docs" className={link}>AI Docs</NavLink>
          <NavLink to="/ai-generate" className={link}>AI Generate</NavLink>
          <NavLink to="/compliance" className={link}>Compliance</NavLink>
          <NavLink to="/trigonometry" className={link}>Trigonometry</NavLink>
          <NavLink to="/test" className={link}>Test</NavLink>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {children}
      </main>

      <footer style={{ borderTop: "1px solid hsl(var(--border))", marginTop: "4rem" }}>
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
            DocOps Platform — Docs treated as production code
          </span>
          <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
            React · TypeScript · MDX · Tailwind CSS
          </span>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Overview /></Layout>} />
        <Route path="/embedded" element={<Layout><EmbeddedDocs /></Layout>} />
        <Route path="/pipeline" element={<Layout><Pipeline /></Layout>} />
        <Route path="/api-reference" element={<Layout><ApiReference /></Layout>} />
        <Route path="/architecture" element={<Layout><Architecture /></Layout>} />
        <Route path="/setup" element={<Layout><Setup /></Layout>} />
        <Route path="/media" element={<Layout><Media /></Layout>} />
        <Route path="/ai-docs" element={<Layout><AiDocs /></Layout>} />
        <Route path="/ai-generate" element={<Layout><AiGenerate /></Layout>} />
        <Route path="/compliance" element={<Layout><Compliance /></Layout>} />
        <Route path="/trigonometry" element={<Layout><Trigonometry /></Layout>} />
        <Route path="/test" element={<Layout><Test /></Layout>} />
      </Routes>
    </BrowserRouter>
  )
}
