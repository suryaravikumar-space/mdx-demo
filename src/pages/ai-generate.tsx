import React from "react"
import Groq from "groq-sdk"
import { evaluate } from "@mdx-js/mdx"
import * as runtime from "react/jsx-runtime"
import remarkGfm from "remark-gfm"
import remarkMdxUi, { preprocessMarkdown } from "@ravikumarsurya/remark-mdx-ui"
import { components as mdxComponents } from "@/components/mdx-provider"
import { MermaidBST, MermaidImbalanced, MermaidTree, MermaidBFS, MermaidDFS } from "@/components/mdx-ui/mermaid"

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
})

const SYSTEM = `You are a technical educator and documentation expert. The user gives you a topic — it may be a data structure, algorithm, system concept, or technology.
Write a 4-page article separated by --- (a line with only three dashes).

Rules for every page:
- Start with ## Page Title, use ### for subsections
- Write 200-300 words per page, be specific and practical
- Every page MUST include exactly one mermaid diagram

Use only plain markdown — every element below auto-renders as a styled component:

Callout boxes:
> [!NOTE]
> Your note here

> [!TIP]
> Your tip here

> [!WARNING]
> Your warning here

Sortable data table (use for comparisons, complexity, properties):
| Operation | Time Complexity | Space Complexity |
|-----------|----------------|-----------------|
| value     | value          | value           |

Mermaid diagram — REQUIRED on every page. Choose the right type for the topic:

For trees (BST, AVL, heap, trie):
\`\`\`mermaid
flowchart TD
  50 --> 30
  50 --> 70
  30 --> 20
  30 --> 40
  70 --> 60
  70 --> 80
\`\`\`

For stacks and queues (show state as vertical/horizontal chain):
\`\`\`mermaid
flowchart TD
  TOP["TOP → 30"]
  B["20"]
  C["BOTTOM → 10"]
  TOP --> B --> C
\`\`\`

For graphs (BFS/DFS, adjacency, weighted edges):
\`\`\`mermaid
flowchart LR
  A((A)) -->|4| B((B))
  A -->|2| C((C))
  B -->|3| D((D))
  C -->|5| D
\`\`\`

For algorithms and traversals (step-by-step flow):
\`\`\`mermaid
flowchart TD
  Start([Start]) --> Init[Initialize queue with root]
  Init --> Empty{Queue empty?}
  Empty -->|No| Visit[Visit front node]
  Visit --> Enqueue[Enqueue children]
  Enqueue --> Empty
  Empty -->|Yes| End([Done])
\`\`\`

For sequences and interactions:
\`\`\`mermaid
sequenceDiagram
  participant A
  participant B
  A->>B: request
  B-->>A: response
\`\`\`

Keep diagrams accurate to the topic (6-10 nodes). Use realistic values (e.g. actual BST numbers, real graph weights).

Numbered steps (ordered list → step-by-step component):
1. First step description
2. Second step description
3. Third step description

Inline highlight with ==double equals== around key terms.

Fenced code block for implementation examples:
\`\`\`python
# code here
\`\`\`

Write 200-300 words per page.`

// ─── Types ────────────────────────────────────────────────────────────────────
type Status = "idle" | "loading" | "done" | "error"
type View = "styled" | "plain"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MDXComp = React.ComponentType<{ components?: Record<string, any> }>

interface PageData {
  styled: MDXComp | null
  plain: MDXComp | null
  title: string
  error: string | null
}

interface ChatMessage {
  role: "user" | "assistant"
  text: string
  pages?: PageData[]
  status?: Status
  compiled?: number
  total?: number
  error?: string | null
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function extractTitle(src: string, index: number): string {
  const m = src.match(/^##?\s+(.+)$/m)
  return m ? m[1].trim() : `Page ${index + 1}`
}

async function compilePage(src: string, withPlugins: boolean): Promise<MDXComp> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { default: Comp } = await evaluate(src, {
    ...(runtime as any),
    remarkPlugins: withPlugins
      ? [remarkGfm, [remarkMdxUi, { callout: true, table: true, mermaid: true, steps: true, highlight: true }]]
      : [remarkGfm],
    development: false,
  })
  return Comp as MDXComp
}

// ─── Article viewer inside chat bubble ────────────────────────────────────────
function ArticleViewer({ pages, compiled, total, status, error }: {
  pages: PageData[]
  compiled: number
  total: number
  status: Status
  error?: string | null
}) {
  const [current, setCurrent] = React.useState(0)
  const [view, setView] = React.useState<View>("styled")
  const page = pages[current]

  const pill: React.CSSProperties = {
    padding: "5px 12px",
    fontSize: "12px",
    fontWeight: 600,
    borderRadius: "6px",
    cursor: "pointer",
    border: "1px solid transparent",
    transition: "all 0.15s",
  }

  if (status === "loading") {
    return (
      <div style={{ marginTop: "8px" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          fontSize: "13px", color: "hsl(var(--muted-foreground))", marginBottom: "12px",
        }}>
          <div style={{
            width: "14px", height: "14px", borderRadius: "50%",
            border: "2px solid hsl(var(--border))",
            borderTopColor: "hsl(var(--foreground))",
            animation: "spin 0.8s linear infinite", flexShrink: 0,
          }} />
          {total > 0 ? `Compiling page ${compiled} of ${total}…` : "Waiting for Groq…"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[75, 90, 60, 85, 50, 70].map((w, i) => (
            <div key={i} style={{
              height: "12px", width: `${w}%`,
              backgroundColor: "hsl(var(--muted))", borderRadius: "4px",
              opacity: 1 - i * 0.08,
            }} />
          ))}
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        marginTop: "8px", padding: "10px 14px", borderRadius: "6px", fontSize: "13px",
        backgroundColor: "hsl(var(--destructive) / 0.1)", color: "hsl(var(--destructive))",
      }}>
        {error}
      </div>
    )
  }

  if (!pages.length || !page) return null

  return (
    <div style={{ marginTop: "12px" }}>
      {/* Page tabs + view toggle */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: "12px", flexWrap: "wrap", gap: "8px",
      }}>
        <div style={{
          display: "flex", borderBottom: "1px solid hsl(var(--border))",
          overflowX: "auto", flex: 1,
        }}>
          {pages.map((p, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: current === i ? 600 : 400,
                background: "transparent",
                border: "none",
                borderBottom: current === i
                  ? "2px solid hsl(var(--foreground))"
                  : "2px solid transparent",
                color: p.error
                  ? "hsl(var(--destructive))"
                  : current === i
                  ? "hsl(var(--foreground))"
                  : "hsl(var(--muted-foreground))",
                cursor: "pointer",
                whiteSpace: "nowrap",
                marginBottom: "-1px",
              }}
            >
              {p.error ? "⚠ " : ""}{i + 1}. {p.title}
            </button>
          ))}
        </div>
        <div style={{
          display: "flex", gap: "3px", padding: "3px",
          backgroundColor: "hsl(var(--muted))", borderRadius: "7px", flexShrink: 0,
        }}>
          {(["styled", "plain"] as View[]).map((v) => (
            <button key={v} onClick={() => setView(v)} style={{
              ...pill,
              backgroundColor: view === v ? "hsl(var(--background))" : "transparent",
              color: view === v ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
              border: view === v ? "1px solid hsl(var(--border))" : "1px solid transparent",
            }}>
              {v === "styled" ? "Styled" : "Plain"}
            </button>
          ))}
        </div>
      </div>

      {/* Page content */}
      <div key={`${current}-${view}`}>
        {page.error ? (
          <div style={{
            padding: "12px", borderRadius: "8px", fontSize: "13px",
            backgroundColor: "hsl(var(--destructive) / 0.08)",
            color: "hsl(var(--destructive))",
            border: "1px solid hsl(var(--destructive) / 0.2)",
          }}>
            <strong>Compile error:</strong> {page.error}
          </div>
        ) : view === "styled" && page.styled ? (
          React.createElement(page.styled, { components: mdxComponents as Record<string, unknown> })
        ) : page.plain ? (
          <div style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: "15px", lineHeight: 1.75,
            color: "hsl(var(--foreground))",
          }}>
            {React.createElement(page.plain, {})}
          </div>
        ) : null}
      </div>

      {/* Prev / Next */}
      {pages.length > 1 && (
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          marginTop: "2rem", paddingTop: "1rem",
          borderTop: "1px solid hsl(var(--border))",
        }}>
          <button
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            style={{
              ...pill, padding: "7px 16px",
              backgroundColor: "hsl(var(--muted))",
              color: current === 0 ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
              opacity: current === 0 ? 0.4 : 1,
              cursor: current === 0 ? "not-allowed" : "pointer",
            }}
          >
            ← Previous
          </button>
          <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
            {current + 1} / {pages.length}
          </span>
          <button
            onClick={() => setCurrent((c) => Math.min(pages.length - 1, c + 1))}
            disabled={current === pages.length - 1}
            style={{
              ...pill, padding: "7px 16px",
              backgroundColor: "hsl(var(--muted))",
              color: current === pages.length - 1 ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
              opacity: current === pages.length - 1 ? 0.4 : 1,
              cursor: current === pages.length - 1 ? "not-allowed" : "pointer",
            }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Diagram showcase ─────────────────────────────────────────────────────────
type DiagramTab = "bst" | "imbalanced" | "graph" | "tree" | "dfs"

const DIAGRAM_TABS: { id: DiagramTab; label: string }[] = [
  { id: "bst",       label: "Balanced BST" },
  { id: "imbalanced", label: "Imbalanced BST" },
  { id: "graph",     label: "Weighted Graph" },
  { id: "tree",      label: "General Tree" },
  { id: "dfs",       label: "DFS Traversal" },
]

function DiagramShowcase() {
  const [active, setActive] = React.useState<DiagramTab>("bst")
  const [open, setOpen] = React.useState(true)

  const tabStyle = (id: DiagramTab): React.CSSProperties => ({
    padding: "5px 12px",
    fontSize: "12px",
    fontWeight: active === id ? 600 : 400,
    background: "transparent",
    border: "none",
    borderBottom: active === id
      ? "2px solid hsl(var(--foreground))"
      : "2px solid transparent",
    color: active === id ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
    cursor: "pointer",
    whiteSpace: "nowrap",
    marginBottom: "-1px",
    transition: "all 0.15s",
  })

  return (
    <div style={{
      borderRadius: "10px",
      border: "1px solid hsl(var(--border))",
      marginBottom: "1rem",
      overflow: "hidden",
      flexShrink: 0,
    }}>
      {/* Header row */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 14px",
        borderBottom: open ? "1px solid hsl(var(--border))" : "none",
        backgroundColor: "hsl(var(--muted) / 0.4)",
      }}>
        <span style={{ fontSize: "12px", fontWeight: 600, color: "hsl(var(--foreground))", letterSpacing: "0.02em" }}>
          Diagram Showcase
        </span>
        <button
          onClick={() => setOpen((v) => !v)}
          style={{
            background: "transparent", border: "none", cursor: "pointer",
            fontSize: "12px", color: "hsl(var(--muted-foreground))",
            padding: "2px 6px", borderRadius: "4px",
          }}
        >
          {open ? "Hide" : "Show"}
        </button>
      </div>

      {open && (
        <>
          {/* Tabs */}
          <div style={{
            display: "flex",
            borderBottom: "1px solid hsl(var(--border))",
            overflowX: "auto",
            padding: "0 10px",
            backgroundColor: "hsl(var(--background))",
          }}>
            {DIAGRAM_TABS.map((t) => (
              <button key={t.id} onClick={() => setActive(t.id)} style={tabStyle(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Diagram */}
          <div style={{ padding: "12px 16px", backgroundColor: "hsl(var(--background))" }}>
            {active === "bst"        && <MermaidBST />}
            {active === "imbalanced" && <MermaidImbalanced />}
            {active === "graph"      && <MermaidBFS />}
            {active === "tree"       && <MermaidTree />}
            {active === "dfs"        && <MermaidDFS />}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AiGenerate() {
  const [input, setInput] = React.useState("")
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [generating, setGenerating] = React.useState(false)
  const bottomRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text || generating) return

    setInput("")
    setGenerating(true)

    const userMsg: ChatMessage = { role: "user", text }
    const assistantMsg: ChatMessage = {
      role: "assistant",
      text,
      pages: [],
      status: "loading",
      compiled: 0,
      total: 0,
      error: null,
    }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    const msgIndex = (prev: ChatMessage[]) => prev.length - 1

    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: text },
        ],
        temperature: 0.7,
        max_tokens: 5000,
      })

      const raw = completion.choices[0]?.message?.content ?? ""
      const sections = raw.split(/\n\s*---\s*\n/).map((s) => s.trim()).filter(Boolean)

      setMessages((prev) => {
        const next = [...prev]
        next[msgIndex(next)] = { ...next[msgIndex(next)], total: sections.length }
        return next
      })

      const result: PageData[] = []
      for (let i = 0; i < sections.length; i++) {
        const section = sections[i]
        const fixed = preprocessMarkdown(section)
        let styled: MDXComp | null = null
        let plain: MDXComp | null = null
        let pageError: string | null = null

        try {
          [styled, plain] = await Promise.all([
            compilePage(fixed, true),
            compilePage(section, false),
          ])
        } catch (err) {
          pageError = err instanceof Error ? err.message : "Compile error"
        }

        result.push({ styled, plain, title: extractTitle(section, i), error: pageError })

        setMessages((prev) => {
          const next = [...prev]
          next[msgIndex(next)] = { ...next[msgIndex(next)], compiled: i + 1, pages: [...result] }
          return next
        })
      }

      setMessages((prev) => {
        const next = [...prev]
        next[msgIndex(next)] = { ...next[msgIndex(next)], status: "done", pages: result }
        return next
      })
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Generation failed"
      setMessages((prev) => {
        const next = [...prev]
        next[msgIndex(next)] = { ...next[msgIndex(next)], status: "error", error: errMsg }
        return next
      })
    } finally {
      setGenerating(false)
    }
  }

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") send()
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)", minHeight: "500px" }}>
      {/* Header */}
      <div style={{ marginBottom: "1rem", flexShrink: 0 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: "0 0 0.25rem", color: "hsl(var(--foreground))" }}>
          AI Content Generator
        </h1>
        <p style={{ color: "hsl(var(--muted-foreground))", margin: 0, fontSize: "13px", lineHeight: 1.5 }}>
          Ask about any topic — data structures, algorithms, systems, tech. Gets a 4-page styled article with diagrams, tables, and code.
        </p>
      </div>

      {/* Diagram showcase */}
      <DiagramShowcase />

      {/* Chat messages */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "8px 0",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
      }}>
        {messages.length === 0 && (
          <div style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: "12px",
            color: "hsl(var(--muted-foreground))",
          }}>
            <div style={{ fontSize: "2rem" }}>✦</div>
            <p style={{ fontSize: "14px", margin: 0, textAlign: "center", maxWidth: "360px", lineHeight: 1.6 }}>
              Try: <em>"Binary Search Tree"</em>, <em>"How BFS works"</em>, <em>"Stack vs Queue"</em>, <em>"Dijkstra's algorithm"</em>
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{
            display: "flex",
            flexDirection: msg.role === "user" ? "row-reverse" : "row",
            gap: "10px",
            alignItems: "flex-start",
          }}>
            {/* Avatar */}
            <div style={{
              width: "30px", height: "30px", borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "13px", fontWeight: 700,
              backgroundColor: msg.role === "user"
                ? "hsl(var(--primary))"
                : "hsl(var(--muted))",
              color: msg.role === "user"
                ? "hsl(var(--primary-foreground))"
                : "hsl(var(--foreground))",
            }}>
              {msg.role === "user" ? "U" : "AI"}
            </div>

            {/* Bubble */}
            <div style={{
              maxWidth: msg.role === "user" ? "70%" : "100%",
              flex: msg.role === "assistant" ? 1 : undefined,
              padding: msg.role === "user" ? "10px 14px" : "14px 18px",
              borderRadius: msg.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
              backgroundColor: msg.role === "user"
                ? "hsl(var(--primary))"
                : "hsl(var(--muted) / 0.5)",
              color: msg.role === "user"
                ? "hsl(var(--primary-foreground))"
                : "hsl(var(--foreground))",
              border: msg.role === "assistant" ? "1px solid hsl(var(--border))" : "none",
              fontSize: "14px",
              lineHeight: 1.5,
            }}>
              {msg.role === "user" ? (
                <span>{msg.text}</span>
              ) : (
                <ArticleViewer
                  pages={msg.pages ?? []}
                  compiled={msg.compiled ?? 0}
                  total={msg.total ?? 0}
                  status={msg.status ?? "idle"}
                  error={msg.error}
                />
              )}
            </div>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={{
        flexShrink: 0,
        marginTop: "12px",
        padding: "10px 12px",
        borderRadius: "12px",
        border: "1px solid hsl(var(--border))",
        backgroundColor: "hsl(var(--background))",
        display: "flex",
        alignItems: "flex-end",
        gap: "10px",
        boxShadow: "0 1px 8px hsl(0 0% 0% / 0.06)",
      }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about Binary Search Tree, Stack, Graph BFS/DFS…"
          rows={1}
          style={{
            flex: 1,
            padding: "6px 4px",
            fontSize: "14px",
            lineHeight: 1.5,
            border: "none",
            outline: "none",
            resize: "none",
            backgroundColor: "transparent",
            color: "hsl(var(--foreground))",
            fontFamily: "inherit",
            maxHeight: "120px",
            overflowY: "auto",
          }}
          onInput={(e) => {
            const el = e.currentTarget
            el.style.height = "auto"
            el.style.height = Math.min(el.scrollHeight, 120) + "px"
          }}
        />
        <button
          onClick={send}
          disabled={generating || !input.trim()}
          style={{
            padding: "8px 18px",
            backgroundColor: generating || !input.trim()
              ? "hsl(var(--muted))"
              : "hsl(var(--primary))",
            color: generating || !input.trim()
              ? "hsl(var(--muted-foreground))"
              : "hsl(var(--primary-foreground))",
            border: "none",
            borderRadius: "8px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: generating || !input.trim() ? "not-allowed" : "pointer",
            flexShrink: 0,
            transition: "all 0.15s",
          }}
        >
          {generating ? "…" : "Send"}
        </button>
      </div>
      <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", textAlign: "center", margin: "6px 0 0" }}>
        ⌘ + Enter to send
      </p>
    </div>
  )
}
