import { create } from 'zustand';
import { ArgDocument } from '../types/argument';
import { parseArgument } from '../parser/argumentParser';

export type ViewMode = 'linear' | 'graph';
export type Theme = 'light' | 'dark';
export type Panel = 'editor' | 'view' | 'symbols';

interface AppState {
  // Document
  document: ArgDocument | null;
  rawSource: string;

  // UI
  theme: Theme;
  viewMode: ViewMode;
  visiblePanels: Set<Panel>;
  selectedNodeId: string | null;

  // Symbol insertion
  pendingInsert: { symbol: string; cursorPos: number } | null;

  // Actions
  setRawSource: (src: string) => void;
  parseSource: () => void;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setViewMode: (v: ViewMode) => void;
  togglePanel: (p: Panel) => void;
  selectNode: (id: string | null) => void;
  importFile: (content: string) => void;
  insertSymbol: (symbol: string, cursorPos: number) => void;
  clearInsert: () => void;
}

const DEFAULT_SOURCE = `---
id: arg-001
title: God and Miracles Relationship
version: 1.0
tags: [philosophy, theology]
field: metaphysics
created: 2026-05-05
updated:
---

# Assumptions
[A1] There are spirits
[A2] The universe operates under consistent natural laws

# Statements
[S1] God exists
[S2] Miracles exist
[S3] Miracles imply a supernatural cause
[S4] Some humans did not die
[S5] All humans die

# Inferences

[P1]:
  text: if [S1] so [S2]  // [S1] → [S2]
  refs: [https://plato.stanford.edu/entries/miracles/]

[P2]:
  text: [S3] ∧ [S1] → supernatural intervention is ◇ possible
  derived_from: [S1, S3]

[P3]:
  text: ∀ human is immortal
  derived_from: [A1]

[P4]:
  text: if ∃ not immortal human ¬ [P3]
  derived_from: [P3]

# Conclusions

[C1]:
  text: based on [P3] and [P4] so there is ◇ that humans can be not immortal
  derived_from: [P3, P4]

[C2]:
  text: Miracles and God coexist ∴ [S2] ∧ [S1]
  derived_from: [A1]

# Objections

[O1]:
  target: [S2]
  type: epistemic
  text: Direct observation of miracles is unreliable

[O2]:
  target: [P2]
  type: logical
  tags: [circular_reasoning]
  text: The inference assumes what it tries to prove

[O3]:
  target: [C1]
  type: alternative_explanation
  text: God may exist without miracles (Deism)

# Responses

[R1]:
  target: [O1]
  text: Historical testimony provides cumulative evidence ∴ [O1] is insufficient

[R2]:
  target: [O2]
  text: The argument does not assume the conclusion but infers it via [P1]

# Questions

[Q1]:
  targets: [P1]
  text: Does scientific evidence allow miracles?
  refs: [https://plato.stanford.edu/entries/science-religion/]

[AQ1]:
  answers: [Q1]
  text: Science does not rule out singular anomalies — ◇ miracles ⊃ ¬ [S5]
`;

export const useStore = create<AppState>((set, get) => ({
  document: parseArgument(DEFAULT_SOURCE),
  rawSource: DEFAULT_SOURCE,
  theme: 'dark',
  viewMode: 'linear',
  visiblePanels: new Set(['editor', 'view', 'symbols'] as Panel[]),
  selectedNodeId: null,
  pendingInsert: null,

  setRawSource: (src) => set({ rawSource: src }),

  parseSource: () => {
    const { rawSource } = get();
    try {
      const doc = parseArgument(rawSource);
      set({ document: doc });
    } catch (e) {
      console.error('Parse error', e);
    }
  },

  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  setViewMode: (viewMode) => set({ viewMode }),

  togglePanel: (p) => set(s => {
    const next = new Set(s.visiblePanels);
    if (next.has(p)) {
      next.delete(p);
    } else {
      next.add(p);
    }
    return { visiblePanels: next };
  }),

  selectNode: (id) => set({ selectedNodeId: id }),

  importFile: (content) => {
    const doc = parseArgument(content);
    set({ rawSource: content, document: doc });
  },

  insertSymbol: (symbol, cursorPos) => set({ pendingInsert: { symbol, cursorPos } }),

  clearInsert: () => set({ pendingInsert: null }),
}));
