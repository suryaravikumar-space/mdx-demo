# Setup — React + Vite + TypeScript + MDX UI

---

## 1. Create the project

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
```

---

## 2. Install dependencies

```bash
npm install \
  tailwindcss @tailwindcss/vite \
  @mdx-js/react @mdx-js/rollup \
  remark-gfm \
  react-router-dom \
  class-variance-authority clsx tailwind-merge
```

---

## 3. Add mdx-ui components

```bash
npx @ravikumarsurya/mdx-ui init
```

Accept all defaults (Enter → Y → Y), then:

```bash
npx @ravikumarsurya/mdx-ui add \
  utils accordion callout code-block file-tree \
  heading horizontal-rule list paragraph steps tabs tree
```

---

## 4. `vite.config.ts`

```ts
import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import mdx from "@mdx-js/rollup"
import remarkGfm from "remark-gfm"

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  plugins: [
    { ...mdx({ providerImportSource: "@mdx-js/react", remarkPlugins: [remarkGfm] }), enforce: "pre" },
    react(),
    tailwindcss(),
  ],
})
```

---

## 5. `tsconfig.app.json` — add path alias

Inside `compilerOptions`, add:

```json
"paths": {
  "@/*": ["./src/*"]
}
```

---

## 6. `src/index.css`

```css
@import "tailwindcss";

@theme inline {
  --color-background:          hsl(var(--background));
  --color-foreground:          hsl(var(--foreground));
  --color-primary:             hsl(var(--primary));
  --color-primary-foreground:  hsl(var(--primary-foreground));
  --color-secondary:           hsl(var(--secondary));
  --color-secondary-foreground: hsl(var(--secondary-foreground));
  --color-muted:               hsl(var(--muted));
  --color-muted-foreground:    hsl(var(--muted-foreground));
  --color-accent:              hsl(var(--accent));
  --color-accent-foreground:   hsl(var(--accent-foreground));
  --color-destructive:         hsl(var(--destructive));
  --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-border:              hsl(var(--border));
  --color-ring:                hsl(var(--ring));
}

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 47.4% 11.2%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --ring: 222.2 47.4% 11.2%;
  }

  * { box-sizing: border-box; border-color: hsl(var(--border)); }

  body {
    margin: 0;
    background-color: hsl(var(--background));
    color: hsl(var(--foreground));
    font-family: system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
}
```

---

## 7. `src/lib/utils.ts`

```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

## 8. `src/vite-env.d.ts`

```ts
/// <reference types="vite/client" />

declare module "*.mdx" {
  import type { ComponentType } from "react"
  const MDXComponent: ComponentType
  export default MDXComponent
}
```

---

## 9. `src/components/mdx-provider.tsx`

```tsx
import { MDXProvider } from "@mdx-js/react"
import type { MDXComponents } from "mdx/types"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "./mdx-ui/accordion"
import { Callout } from "./mdx-ui/callout"
import { CodeBlock } from "./mdx-ui/code-block"
import { FileTree } from "./mdx-ui/file-tree"
import { H1, H2, H3, H4 } from "./mdx-ui/heading"
import { HorizontalRule } from "./mdx-ui/horizontal-rule"
import { UnorderedList, OrderedList, ListItem } from "./mdx-ui/list"
import { Lead, Muted } from "./mdx-ui/paragraph"
import { Steps, Step } from "./mdx-ui/steps"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./mdx-ui/tabs"
import { Tree, TreeItem } from "./mdx-ui/tree"

const components: MDXComponents = {
  // Use these by name in any .mdx file — no imports needed
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
  Callout, CodeBlock, FileTree,
  HorizontalRule, Lead, Muted,
  Steps, Step,
  Tabs, TabsList, TabsTrigger, TabsContent,
  Tree, TreeItem,

  // Markdown syntax → styled components
  h1: H1, h2: H2, h3: H3, h4: H4,
  hr: HorizontalRule,
  ul: UnorderedList, ol: OrderedList, li: ListItem,
  pre: CodeBlock,
}

export function MdxProvider({ children }: { children: React.ReactNode }) {
  return <MDXProvider components={components}>{children}</MDXProvider>
}
```

---

## 10. `src/main.tsx`

```tsx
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
```

---

## 11. Write MDX pages

Create the pages folder:

```bash
mkdir src/pages
```

**`src/pages/home.mdx`**

```mdx
# Home

<Lead>Welcome to the docs platform.</Lead>

<Callout variant="info" title="What is this?">
  This page is written in MDX — Markdown with embedded React components.
</Callout>

<HorizontalRule />

## Installation

<Tabs defaultValue="npm">
  <TabsList>
    <TabsTrigger value="npm">npm</TabsTrigger>
    <TabsTrigger value="pnpm">pnpm</TabsTrigger>
  </TabsList>
  <TabsContent value="npm">

```bash
npm install @ravikumarsurya/mdx-ui
```

</TabsContent>
  <TabsContent value="pnpm">

```bash
pnpm add @ravikumarsurya/mdx-ui
```

</TabsContent>
</Tabs>
```

**`src/pages/guide.mdx`**

```mdx
# Getting Started

<Steps>
  <Step title="Install">
    Run `npm install` to install all dependencies.
  </Step>
  <Step title="Configure">
    Update `vite.config.ts` with the MDX plugin and Tailwind.
  </Step>
  <Step title="Run">
    Run `npm run dev` and open http://localhost:5173.
  </Step>
</Steps>

<HorizontalRule />

## Project structure

<FileTree>
{`src/
  components/
    mdx-ui/
      callout.tsx
      tabs.tsx
    mdx-provider.tsx
  pages/
    home.mdx
    guide.mdx
  App.tsx
  main.tsx`}
</FileTree>
```

---

## 12. `src/App.tsx` — routing

```tsx
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom"
import Home from "./pages/home.mdx"
import Guide from "./pages/guide.mdx"

function Layout({ children }: { children: React.ReactNode }) {
  const link = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium"
      : "px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent text-sm font-medium transition-colors"

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "hsl(var(--background))" }}>
      <header style={{ borderBottom: "1px solid hsl(var(--border))" }}>
        <div className="max-w-4xl mx-auto px-6 py-3 flex gap-2">
          <NavLink to="/" end className={link}>Home</NavLink>
          <NavLink to="/guide" className={link}>Guide</NavLink>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/guide" element={<Layout><Guide /></Layout>} />
      </Routes>
    </BrowserRouter>
  )
}
```

---

## 13. Run

```bash
npm run dev
```

Open **http://localhost:5173**

---

## Image and YouTube components

### Image

`Image` is provided by mdx-ui (`src/components/mdx-ui/image.tsx`).

```mdx
<Image
  src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80"
  alt="Circuit board"
  caption="Optional caption shown below the image"
/>
```

| Prop | Type | Required |
|------|------|----------|
| `src` | `string` | Yes |
| `alt` | `string` | Yes |
| `caption` | `string` | No |
| `width` | `number` | No |
| `height` | `number` | No |

### YouTube

`YouTube` is a custom component — create `src/components/mdx-ui/youtube.tsx`:

```tsx
import { cn } from "@/lib/utils"

export interface YouTubeProps {
  id: string
  title?: string
  caption?: string
  className?: string
  start?: number
}

export function YouTube({ id, title = "YouTube video", caption, className, start }: YouTubeProps) {
  const src = `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ""}`

  return (
    <figure className={cn("my-6", className)}>
      <div className="overflow-hidden rounded-lg border border-border" style={{ position: "relative", paddingBottom: "56.25%" }}>
        <iframe
          src={src}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted-foreground italic">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
```

Then register both in `mdx-provider.tsx`:

```tsx
import { Image } from "./mdx-ui/image"
import { YouTube } from "./mdx-ui/youtube"

const components: MDXComponents = {
  Image,
  YouTube,
  // ... rest of components
}
```

Usage in any `.mdx` file:

```mdx
<YouTube
  id="Tn6-PIqc4UM"
  title="React in 100 Seconds"
  caption="React explained in 100 seconds — Fireship"
/>
```

The `id` is the `v=` value from a YouTube URL. `start` is optional — seconds to seek to on load.

---

## Common errors

| Error | Fix |
|-------|-----|
| UI is empty / no styles | `@theme inline` block missing from `index.css` — Step 6 |
| `MDXContent` render error | Component used in `.mdx` not registered in `mdx-provider.tsx` — add it as a named key |
| Build fails on `.mdx` file | `enforce: "pre"` missing from MDX plugin in `vite.config.ts` — Step 4 |
| MDX parse error on closing tag | Markdown list directly before an indented `</TabsContent>` — remove indentation from the closing tag |
