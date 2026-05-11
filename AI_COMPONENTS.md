# How AI-Generated Content Gets Our Components

## The Full Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│  1. GROQ API                                                    │
│                                                                 │
│  You send a prompt → Llama 3.3 returns plain Markdown text     │
│                                                                 │
│  > [!NOTE]                    ← blockquote syntax              │
│  > This is important          ← (not a component yet)          │
│                                                                 │
│  | Col A | Col B |            ← GFM table syntax               │
│  |-------|-------|            ← (not a component yet)          │
│  | val 1 | val 2 |                                             │
└──────────────────────────────┬──────────────────────────────────┘
                               │  raw markdown string
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. preprocessMarkdown()  — from @ravikumarsurya/remark-mdx-ui  │
│                                                                 │
│  Fixes edge cases in LLM output before MDX compilation:        │
│  - Numbered lists followed by code blocks (parser ambiguity)   │
│  - Stray characters that break MDX syntax                      │
└──────────────────────────────┬──────────────────────────────────┘
                               │  cleaned markdown string
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. evaluate()  — from @mdx-js/mdx                              │
│                                                                 │
│  Compiles the markdown string into a React component            │
│  at RUNTIME (in the browser, not at build time).               │
│                                                                 │
│  During compilation, remark plugins run:                        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  remarkGfm                                              │   │
│  │  Enables GitHub Flavored Markdown:                      │   │
│  │  tables, strikethrough, task lists                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  remarkMdxUi  { callout: true, table: true }            │   │
│  │                                                         │   │
│  │  TRANSFORMS markdown syntax → JSX component NAMES:     │   │
│  │                                                         │   │
│  │  > [!NOTE]           becomes →  <Callout variant="note">│   │
│  │  > This is important            This is important       │   │
│  │                                 </Callout>              │   │
│  │                                                         │   │
│  │  | Col A | Col B |  becomes →  <DataTable              │   │
│  │  |-------|-------|              headers={["Col A","Col B"│   │
│  │  | val 1 | val 2 |             rows={[["val 1","val 2"] │   │
│  │                                />                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Output: a compiled React component function                    │
│  It has JSX like: <Callout>, <DataTable> — just NAMES,         │
│  not actual implementations yet.                               │
└──────────────────────────────┬──────────────────────────────────┘
                               │  compiled React component
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│  4. React.createElement(StyledContent, { components: map })     │
│                                                                 │
│  The components prop is the INJECTION POINT.                   │
│                                                                 │
│  components = {                                                 │
│    Callout:   → our <Callout> from callout.tsx                  │
│    DataTable: → our <DataTable> from data-table.tsx             │
│    Highlight: → our <Highlight> from highlight.tsx              │
│    Mermaid:   → our <Mermaid> from mermaid.tsx  ← NEW          │
│    h1:        → our <H1> styled heading                         │
│    h2:        → our <H2> styled heading                         │
│    pre:       → our <CodeBlock> with copy button                │
│    ...all other mdx-ui components                              │
│  }                                                              │
│                                                                 │
│  MDX resolves the names at RENDER TIME:                        │
│  <Callout> in the compiled JSX → looks up "Callout" in map    │
│                                → renders our actual component  │
│                                                                 │
│  Without the map (plain view):                                  │
│  <Callout> has no implementation → falls back to nothing       │
│  blockquote stays as <blockquote> (browser default)            │
│  table stays as <table> (browser default)                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Why Two Steps? (Names vs Implementations)

The remark plugin and the components map are intentionally separated:

```
remark plugin  →  decides WHAT to render   (the name: "Callout")
components map →  decides HOW to render it  (the actual component)
```

This means you can swap the visual implementation without changing
the plugin. If you redesign `<Callout>`, the AI-generated content
automatically uses the new design.

---

## Plain vs Styled — What Changes

```
STYLED view
  Groq text → preprocessMarkdown → evaluate + remarkMdxUi → <Callout>, <DataTable>
                                                              rendered with mdxComponents map

PLAIN view
  Groq text (raw) → evaluate + remarkGfm only → <blockquote>, <table>
                                                  no components map
                                                  browser default HTML elements
```

The plain view skips `preprocessMarkdown` and `remarkMdxUi` entirely —
you see raw LLM markdown with zero component transformation.

---

## Mermaid — How It Works Differently

Mermaid is NOT injected by the AI pipeline. It is used directly in
static `.mdx` pages by authors writing JSX explicitly:

```mdx
<Mermaid
  caption="Optional label below"
  chart={`
flowchart LR
  A[Start] --> B[End]
`}
/>
```

```
Static .mdx page
      ↓
Vite build (compile time, not runtime)
      ↓
<Mermaid chart="flowchart LR ..."> in compiled JSX
      ↓
Browser mounts the component
      ↓
useEffect → mermaid.render(id, chart) → SVG string
      ↓
innerHTML = SVG → diagram visible
```

Key difference from Callout / DataTable:
- Callout/DataTable:  markdown syntax → remarkMdxUi → JSX name → map → component
- Mermaid:            author writes JSX directly → component → renders SVG at runtime

Mermaid initialises once (neutral theme, inherited font).
Each diagram gets a unique ID to prevent SVG collisions.

---

## Where This Lives in Code

| File | Role |
|------|------|
| `src/pages/ai-docs.tsx` | Fixed-topic AI page — Groq + evaluate() + page tabs |
| `src/pages/ai-generate.tsx` | User-prompt AI page — textarea + same pipeline |
| `src/components/mdx-provider.tsx` | Exports the `components` map — all components registered here |
| `src/components/mdx-ui/callout.tsx` | `<Callout>` — from `> [!NOTE]` via remarkMdxUi |
| `src/components/mdx-ui/data-table.tsx` | `<DataTable>` — from GFM tables via remarkMdxUi, sortable columns |
| `src/components/mdx-ui/highlight.tsx` | `<Highlight color="...">` — 8 color variants, inline text marking |
| `src/components/mdx-ui/mermaid.tsx` | `<Mermaid chart="...">` — renders diagram SVG at runtime |
| `src/components/mdx-ui/code-block.tsx` | `<CodeBlock>` — fenced code, copy button, line numbers |
| `@ravikumarsurya/remark-mdx-ui` | Remark plugin — transforms markdown → JSX names at compile time |
| `@mdx-js/mdx` evaluate() | Compiles markdown string → React component at runtime in browser |
| `mermaid` | Renders diagram syntax → SVG in the browser |
