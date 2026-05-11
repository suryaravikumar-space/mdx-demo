import * as React from "react"
import { cn } from "@/lib/utils"

const colorMap: Record<string, string> = {
  yellow: "bg-yellow-200/80  text-yellow-900",
  green:  "bg-green-200/80   text-green-900",
  blue:   "bg-blue-200/80    text-blue-900",
  red:    "bg-red-200/80     text-red-900",
  purple: "bg-purple-200/80  text-purple-900",
  orange: "bg-orange-200/80  text-orange-900",
  pink:   "bg-pink-200/80    text-pink-900",
  cyan:   "bg-cyan-200/80    text-cyan-900",
}

interface HighlightProps extends React.HTMLAttributes<HTMLElement> {
  color?: keyof typeof colorMap
  children: React.ReactNode
}

export function Highlight({ children, color = "yellow", className, ...props }: HighlightProps) {
  return (
    <mark
      className={cn("rounded px-1 py-0.5 font-medium", colorMap[color], className)}
      {...props}
    >
      {children}
    </mark>
  )
}
