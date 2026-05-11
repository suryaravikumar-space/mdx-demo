import * as React from "react"
import { cn } from "@/lib/utils"

type SortDir = "asc" | "desc" | null

interface Column {
  key: string
  label?: string
}

// Format A — from manual MDX usage:  columns={[{key,label}]} rows={[{key: val}]}
// Format B — from remark-mdx-ui plugin: headers={["Col",...]} rows={[["val",...],...]}
interface DataTableProps {
  columns?: Column[] | string[]
  headers?: string[]
  rows?: Record<string, string | number>[] | string[][]
  className?: string
}

function normalise(props: DataTableProps): { columns: Column[]; rows: Record<string, string>[] } {
  // Plugin format: headers + rows as 2D string array
  if (props.headers) {
    const cols: Column[] = props.headers.map((h) => ({ key: h, label: h }))
    const rawRows = (props.rows ?? []) as string[][]
    const objRows = rawRows.map((cells) =>
      Object.fromEntries(props.headers!.map((h, i) => [h, String(cells[i] ?? "")]))
    )
    return { columns: cols, rows: objRows }
  }

  // Manual format: columns + rows as object array
  const rawCols = props.columns ?? []
  const cols: Column[] = rawCols.map((c) =>
    typeof c === "string" ? { key: c } : c
  )
  const rows = (props.rows ?? []) as Record<string, string | number>[]
  const objRows = rows.map((r) =>
    Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v ?? "")]))
  )
  return { columns: cols, rows: objRows }
}

function SortIcon({ dir }: { dir: SortDir }) {
  if (dir === "asc")
    return <span className="ml-1.5 inline-block text-foreground" aria-hidden>↑</span>
  if (dir === "desc")
    return <span className="ml-1.5 inline-block text-foreground" aria-hidden>↓</span>
  return <span className="ml-1.5 inline-block opacity-30" aria-hidden>⇅</span>
}

export function DataTable(props: DataTableProps) {
  const { columns, rows } = normalise(props)

  const [sortKey, setSortKey] = React.useState<string | null>(null)
  const [sortDir, setSortDir] = React.useState<SortDir>(null)

  function handleSort(key: string) {
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir("asc")
    } else if (sortDir === "asc") {
      setSortDir("desc")
    } else {
      setSortKey(null)
      setSortDir(null)
    }
  }

  const sorted = React.useMemo(() => {
    if (!sortKey || !sortDir) return rows
    return [...rows].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey], undefined, {
        sensitivity: "base",
        numeric: true,
      })
      return sortDir === "asc" ? cmp : -cmp
    })
  }, [rows, sortKey, sortDir])

  const codeKeys = new Set(["prop", "type", "default", "returns", "key", "value"])

  return (
    <div className={cn("my-6 w-full overflow-x-auto rounded-lg border", props.className)}>
      <table className="w-full caption-bottom text-sm">
        <thead className="border-b bg-muted/50">
          <tr>
            {columns.map(({ key, label }) => {
              const dir: SortDir = sortKey === key ? sortDir : null
              return (
                <th
                  key={key}
                  onClick={() => handleSort(key)}
                  className={cn(
                    "h-11 px-4 text-left align-middle font-medium text-muted-foreground",
                    "cursor-pointer select-none whitespace-nowrap",
                    "hover:bg-muted/80 transition-colors",
                    sortKey === key && "text-foreground"
                  )}
                  aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}
                >
                  {label ?? key.charAt(0).toUpperCase() + key.slice(1)}
                  <SortIcon dir={dir} />
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr
              key={i}
              className={cn("border-b transition-colors hover:bg-muted/50", "[&:last-child]:border-0")}
            >
              {columns.map(({ key }) => (
                <td key={key} className="px-4 py-3 align-middle">
                  {codeKeys.has(key)
                    ? <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">{row[key]}</code>
                    : row[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
