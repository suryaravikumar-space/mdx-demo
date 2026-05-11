import * as React from "react"
import { cn } from "@/lib/utils"

// Module-level cache: key = `${diagram}:${isDark}` → rendered SVG string
const svgCache = new Map<string, string>()

function useDarkMode(): boolean {
  const [isDark, setIsDark] = React.useState(false)

  React.useEffect(() => {
    const check = () =>
      document.documentElement.classList.contains("dark") ||
      window.matchMedia("(prefers-color-scheme: dark)").matches

    setIsDark(check())

    const observer = new MutationObserver(() => setIsDark(check()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onMqChange = () => setIsDark(check())
    mq.addEventListener("change", onMqChange)

    return () => {
      observer.disconnect()
      mq.removeEventListener("change", onMqChange)
    }
  }, [])

  return isDark
}

interface MermaidProps {
  children?: string  // hand-authored JSX: <Mermaid>diagram</Mermaid>
  chart?: string     // remark-mdx-ui plugin or AI JSX: <Mermaid chart={`...`} />
  className?: string
}

// ─── Core renderer ────────────────────────────────────────────────────────────
function MermaidRenderer({
  diagram,
  isDark,
  className,
}: {
  diagram: string
  isDark: boolean
  className?: string
}) {
  const [svg, setSvg] = React.useState<string>("")
  const [error, setError] = React.useState<string>("")
  const id = React.useId().replace(/:/g, "")

  React.useEffect(() => {
    if (!diagram) return
    let cancelled = false
    const cacheKey = `${diagram}:${isDark}`

    if (svgCache.has(cacheKey)) {
      setSvg(svgCache.get(cacheKey)!)
      return
    }

    async function render() {
      try {
        const mermaid = (await import("mermaid")).default
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "neutral",
          securityLevel: "strict",
        })
        const { svg: rendered } = await mermaid.render(`mermaid-${id}`, diagram)
        if (!cancelled) {
          svgCache.set(cacheKey, rendered)
          setSvg(rendered)
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Render failed")
      }
    }

    render()
    return () => { cancelled = true }
  }, [diagram, id, isDark])

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
        Diagram error: {error}
      </div>
    )
  }

  if (!svg) {
    return (
      <div className={cn("flex h-32 items-center justify-center rounded-lg border bg-muted/30", className)}>
        <span className="text-sm text-muted-foreground">Rendering diagram…</span>
      </div>
    )
  }

  return (
    <div
      className={cn("overflow-x-auto rounded-lg border bg-background p-4", className)}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

// ─── Badge label above diagram ─────────────────────────────────────────────────
function DiagramLabel({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      display: "inline-block",
      marginBottom: "6px",
      padding: "2px 10px",
      borderRadius: "999px",
      fontSize: "11px",
      fontWeight: 600,
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      backgroundColor: color + "22",
      color: color,
      border: `1px solid ${color}44`,
    }}>
      {label}
    </span>
  )
}

// ─── Default diagrams ──────────────────────────────────────────────────────────

const DEFAULT_BST = `flowchart TD
  50 --> 30
  50 --> 70
  30 --> 20
  30 --> 40
  70 --> 60
  70 --> 80
  20 --> 10
  20 --> 25`

const DEFAULT_IMBALANCED = `flowchart TD
  10 --> N1["∅"]
  10 --> 20
  20 --> N2["∅"]
  20 --> 35
  35 --> 30
  35 --> 50
  50 --> N3["∅"]
  50 --> 70`

const DEFAULT_TREE = `flowchart TD
  Root --> A[Animals]
  Root --> B[Plants]
  Root --> C[Fungi]
  A --> D[Mammals]
  A --> E[Birds]
  D --> F[Primates]
  D --> G[Rodents]
  B --> H[Flowering]
  B --> I[Non-flowering]`

const DEFAULT_BFS = `flowchart LR
  A((A)) -->|4| B((B))
  A -->|2| C((C))
  B -->|3| D((D))
  C -->|5| D
  B -->|1| E((E))
  D -->|6| E
  C -->|7| F((F))
  F -->|2| E`

const DEFAULT_DFS = `flowchart TD
  1((1)) --> 2((2))
  1((1)) --> 3((3))
  2((2)) --> 4((4))
  2((2)) --> 5((5))
  3((3)) --> 6((6))
  3((3)) --> 7((7))
  4((4)) --> 8((8))
  4((4)) --> 9((9))`

// ─── Public components ─────────────────────────────────────────────────────────

/** Generic Mermaid — auto-transform target + hand-authored fallback */
export function Mermaid({ children, chart, className }: MermaidProps) {
  const isDark = useDarkMode()
  const diagram = (chart ?? children ?? "").trim()
  return (
    <div className="my-4">
      <MermaidRenderer diagram={diagram} isDark={isDark} className={className} />
    </div>
  )
}

/** Binary Search Tree — balanced BST by default */
export function MermaidBST({ children, chart, className }: MermaidProps) {
  const isDark = useDarkMode()
  const diagram = (chart ?? children ?? DEFAULT_BST).trim()
  return (
    <div className="my-4">
      <DiagramLabel label="Binary Search Tree" color="#3b82f6" />
      <MermaidRenderer diagram={diagram} isDark={isDark} className={className} />
    </div>
  )
}

/** Imbalanced BST — right-skewed tree showing height imbalance */
export function MermaidImbalanced({ children, chart, className }: MermaidProps) {
  const isDark = useDarkMode()
  const diagram = (chart ?? children ?? DEFAULT_IMBALANCED).trim()
  return (
    <div className="my-4">
      <DiagramLabel label="Imbalanced BST" color="#ef4444" />
      <MermaidRenderer diagram={diagram} isDark={isDark} className={className} />
    </div>
  )
}

/** General Tree — hierarchical structure by default */
export function MermaidTree({ children, chart, className }: MermaidProps) {
  const isDark = useDarkMode()
  const diagram = (chart ?? children ?? DEFAULT_TREE).trim()
  return (
    <div className="my-4">
      <DiagramLabel label="Tree Structure" color="#8b5cf6" />
      <MermaidRenderer diagram={diagram} isDark={isDark} className={className} />
    </div>
  )
}

/** BFS — weighted graph with level-order traversal by default */
export function MermaidBFS({ children, chart, className }: MermaidProps) {
  const isDark = useDarkMode()
  const diagram = (chart ?? children ?? DEFAULT_BFS).trim()
  return (
    <div className="my-4">
      <DiagramLabel label="BFS — Breadth-First Search" color="#10b981" />
      <MermaidRenderer diagram={diagram} isDark={isDark} className={className} />
    </div>
  )
}

/** DFS — depth-first traversal tree by default */
export function MermaidDFS({ children, chart, className }: MermaidProps) {
  const isDark = useDarkMode()
  const diagram = (chart ?? children ?? DEFAULT_DFS).trim()
  return (
    <div className="my-4">
      <DiagramLabel label="DFS — Depth-First Search" color="#f59e0b" />
      <MermaidRenderer diagram={diagram} isDark={isDark} className={className} />
    </div>
  )
}
