/// <reference types="vite/client" />

declare module "*.mdx" {
  import type { ComponentType } from "react"
  const MDXComponent: ComponentType
  export default MDXComponent
}

declare module "@ravikumarsurya/remark-mdx-ui" {
  import type { Plugin } from "unified"
  const remarkMdxUi: Plugin<[{ callout?: boolean; table?: boolean }?]>
  export default remarkMdxUi
  export function preprocessMarkdown(content: string): string
}
