/**
 * Remark plugin — transforms fenced mermaid code blocks into <Mermaid> JSX.
 *
 * Input (markdown):
 *   ```mermaid
 *   flowchart LR
 *     A --> B
 *   ```
 *
 * Output (MDX JSX node):
 *   <Mermaid>flowchart LR\n  A --> B</Mermaid>
 *
 * This means the LLM only needs to write a normal fenced code block —
 * no JSX knowledge required. Mermaid auto-renders like Callout and DataTable.
 */
import { visit } from "unist-util-visit"
import type { Root, Code } from "mdast"
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx"

export function remarkMermaid() {
  return (tree: Root) => {
    visit(tree, "code", (node: Code, index, parent) => {
      if (node.lang !== "mermaid" || index == null || !parent) return

      const jsxNode: MdxJsxFlowElement = {
        type: "mdxJsxFlowElement",
        name: "Mermaid",
        attributes: [],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        children: [{ type: "text", value: node.value } as any],
      }

      parent.children.splice(index, 1, jsxNode as never)
    })
  }
}
