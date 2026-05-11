# Repository Guidelines

Custom argument markdown parser with interactive visualization — converts structured markdown into node-graph and linear views for analyzing logical arguments.

## Project Structure & Module Organization

```
src/
├── App.tsx                 # Root layout, panel orchestration
├── components/
│   ├── LinearView.tsx      # List-based argument view
│   ├── GraphView.tsx       # @xyflow/react node-graph view
│   ├── EditorPanel.tsx     # CodeMirror markdown editor
│   ├── SymbolPalette.tsx   # Logic symbol picker
│   └── Header.tsx          # Theme/view toggles
├── parser/
│   └── argumentParser.ts   # Core parser, edge-building, inline text tokenizer
├── store/
│   └── useStore.ts         # Zustand state (document, theme, view, panels)
├── types/
│   └── argument.ts         # ArgDocument, ArgNode, ArgEdge, ParsedSegment types
└── config/
    └── layers.ts           # (referenced but path unclear — verify before using)
```

Core parsing flow: markdown string → `parseArgument()` → `ArgDocument` (nodes + edges + warnings). Inline text refs like `[P1]` and logic symbols are tokenized by `parseInlineText()`.

## Build, Test, and Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build locally
```

Single-file output via `vite-plugin-singlefile` — all assets inlined into the HTML for portability.

## Coding Style & Naming Conventions

- **TypeScript strict mode** — `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`
- **Path alias** — `@/*` maps to `src/*`
- **State** — Zustand store; actions prefixed with `set`/`toggle`/`parse`
- **Node IDs** — uppercase prefix + number (e.g., `A1`, `P1`, `C1`) mapped to `NodeLayer` enum
- **Inline symbols** — defined in `LOGIC_SYMBOLS` map in `argumentParser.ts`

## Testing Guidelines

No test framework configured. For manual testing, the default source in `useStore.ts` (`DEFAULT_SOURCE`) covers all node types — use it as a reference when making parser changes.