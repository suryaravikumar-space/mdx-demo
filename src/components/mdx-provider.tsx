import { MDXProvider } from "@mdx-js/react"
import type { MDXComponents } from "mdx/types"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./mdx-ui/accordion"
import { Blockquote } from "./mdx-ui/blockquote"
import { Callout } from "./mdx-ui/callout"
import { CodeBlock } from "./mdx-ui/code-block"
import { FileTree } from "./mdx-ui/file-tree"
import { H1, H2, H3, H4 } from "./mdx-ui/heading"
import { HorizontalRule } from "./mdx-ui/horizontal-rule"
import { Image } from "./mdx-ui/image"
import { YouTube } from "./mdx-ui/youtube"
import { UnorderedList, OrderedList, ListItem } from "./mdx-ui/list"
import { Lead, Intro, Muted } from "./mdx-ui/paragraph"
import { Steps, Step } from "./mdx-ui/steps"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./mdx-ui/tabs"
import { Tree, TreeItem } from "./mdx-ui/tree"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "./mdx-ui/table"
import { DataTable } from "./mdx-ui/data-table"
import { Highlight } from "./mdx-ui/highlight"
import { Mermaid, MermaidBST, MermaidImbalanced, MermaidTree, MermaidBFS, MermaidDFS } from "./mdx-ui/mermaid"
import { CertificationBadge } from "./mdx-ui/certification-badge"
import { DataTypeTable } from "./mdx-ui/data-type-table"
import { HardwareSpec } from "./mdx-ui/hardware-spec"
import { PrivacyTable } from "./mdx-ui/privacy-table"
import { RegisterMap } from "./mdx-ui/register-map"
import { SecurityNote } from "./mdx-ui/security-note"
import { Alert, AlertTitle, AlertDescription } from "./mdx-ui/alert"
import { Badge } from "./mdx-ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./mdx-ui/card"
import { Changelog, ChangelogEntry, ChangelogItem } from "./mdx-ui/changelog"
import { CodeGroup } from "./mdx-ui/code-group"
import { DiffBlock } from "./mdx-ui/diff-block"
import { Kbd } from "./mdx-ui/kbd"
import { BlockMath, InlineMath } from "./mdx-ui/math"
import { Spoiler } from "./mdx-ui/spoiler"
import { Terminal, TerminalLine } from "./mdx-ui/terminal"
// import { Reveal } from "./mdx-ui/reveal"
import { ComplexityTable } from "./mdx-ui/complexity-table"
import { Annotation } from "./mdx-ui/annotation"
import { Definition } from "./mdx-ui/definition"
import { GlossaryProvider, Term } from "./mdx-ui/glossary"
import { Invariant } from "./mdx-ui/invariant"

export const components: MDXComponents = {
  // Named components — usable as <ComponentName /> in .mdx files
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Blockquote,
  Callout,
  CodeBlock,
  FileTree,
  HorizontalRule,
  Image,
  YouTube,
  Lead,
  Intro,
  Muted,
  Steps,
  Step,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Tree,
  TreeItem,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  DataTable,
  Highlight,
  Mermaid,
  MermaidBST,
  MermaidImbalanced,
  MermaidTree,
  MermaidBFS,
  MermaidDFS,
  CertificationBadge,
  DataTypeTable,
  HardwareSpec,
  PrivacyTable,
  RegisterMap,
  SecurityNote,
  Alert,
  AlertTitle,
  AlertDescription,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Changelog,
  ChangelogEntry,
  ChangelogItem,
  CodeGroup,
  DiffBlock,
  Kbd,
  BlockMath,
  InlineMath,
  Spoiler,
  Terminal,
  TerminalLine,
  // Reveal,
  ComplexityTable,
  Annotation,
  Definition,
  GlossaryProvider,
  Term,
  Invariant,

  // Override default HTML elements rendered from Markdown syntax
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  blockquote: Blockquote,
  hr: HorizontalRule,
  ul: UnorderedList,
  ol: OrderedList,
  li: ListItem,
  pre: CodeBlock,
}

export function MdxProvider({ children }: { children: React.ReactNode }) {
  return <MDXProvider components={components}>{children}</MDXProvider>
}
