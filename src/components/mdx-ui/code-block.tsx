import * as React from "react"
import { cn } from "@/lib/utils"

export interface CodeBlockProps extends React.HTMLAttributes<HTMLElement> {
  title?: string
  showLineNumbers?: boolean
  "data-language"?: string
  "data-title"?: string
}

export function CodeBlock({
  className,
  title,
  showLineNumbers = false,
  children,
  "data-language": dataLanguage,
  "data-title": dataTitle,
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const contentRef = React.useRef<HTMLDivElement>(null)

  const displayTitle = title ?? dataTitle
  const language = dataLanguage

  const handleCopy = async () => {
    const text = contentRef.current?.innerText ?? ""
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard not available
    }
  }

  // When used via `pre: CodeBlock` override, MDX passes a <code> child directly.
  // When used explicitly as <CodeBlock> in MDX, children may be <pre><code>…</pre>.
  // Using a <div> wrapper (not <pre>) makes both cases valid HTML.
  return (
    <figure
      className="my-6 overflow-hidden rounded-lg border border-border bg-muted not-prose"
      data-code-block
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/80 px-4 py-2 min-h-[36px]">
        <div className="flex items-center gap-2">
          {displayTitle ? (
            <span className="text-sm font-medium text-foreground">{displayTitle}</span>
          ) : language ? (
            <span className="text-xs text-muted-foreground font-mono uppercase tracking-wide">
              {language}
            </span>
          ) : null}
        </div>
        <button
          onClick={handleCopy}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors select-none cursor-pointer"
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <div
        ref={contentRef}
        className={cn(
          "overflow-x-auto p-4 text-sm font-mono leading-relaxed",
          "[&_pre]:m-0 [&_pre]:p-0 [&_pre]:bg-transparent [&_pre]:border-0",
          "[&_code]:bg-transparent [&_code]:p-0 [&_code]:border-0 [&_code]:text-inherit",
          showLineNumbers && "[counter-reset:line]",
          className
        )}
      >
        {children}
      </div>
    </figure>
  )
}
