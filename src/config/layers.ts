import { NodeLayer, EdgeType } from '../types/argument';

export interface LayerConfig {
  label: string;
  prefix: string;
  color: string;          // tailwind text color
  bg: string;             // tailwind bg color
  border: string;         // tailwind border color
  darkBg: string;
  darkBorder: string;
  darkText: string;
  dot: string;            // hex for graph node
  description: string;
  icon: string;           // emoji icon
}

export const LAYER_CONFIG: Record<NodeLayer, LayerConfig> = {
  assumption: {
    label: 'Assumption',
    prefix: 'A',
    color: 'text-violet-700',
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    darkBg: 'dark:bg-violet-950/40',
    darkBorder: 'dark:border-violet-700',
    darkText: 'dark:text-violet-300',
    dot: '#8b5cf6',
    description: 'Background beliefs and axioms taken as given',
    icon: '🔷',
  },
  statement: {
    label: 'Statement',
    prefix: 'S',
    color: 'text-sky-700',
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    darkBg: 'dark:bg-sky-950/40',
    darkBorder: 'dark:border-sky-700',
    darkText: 'dark:text-sky-300',
    dot: '#0ea5e9',
    description: 'Atomic reusable propositions',
    icon: '📌',
  },
  inference: {
    label: 'Inference',
    prefix: 'P',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    darkBg: 'dark:bg-amber-950/40',
    darkBorder: 'dark:border-amber-700',
    darkText: 'dark:text-amber-300',
    dot: '#f59e0b',
    description: 'Reasoning units — first-class logical inferences',
    icon: '⚙️',
  },
  conclusion: {
    label: 'Conclusion',
    prefix: 'C',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    darkBg: 'dark:bg-emerald-950/40',
    darkBorder: 'dark:border-emerald-700',
    darkText: 'dark:text-emerald-300',
    dot: '#10b981',
    description: 'Derived claims and final positions',
    icon: '✅',
  },
  objection: {
    label: 'Objection',
    prefix: 'O',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    darkBg: 'dark:bg-rose-950/40',
    darkBorder: 'dark:border-rose-700',
    darkText: 'dark:text-rose-300',
    dot: '#f43f5e',
    description: 'Attack nodes challenging other claims',
    icon: '⚔️',
  },
  response: {
    label: 'Response',
    prefix: 'R',
    color: 'text-teal-700',
    bg: 'bg-teal-50',
    border: 'border-teal-300',
    darkBg: 'dark:bg-teal-950/40',
    darkBorder: 'dark:border-teal-700',
    darkText: 'dark:text-teal-300',
    dot: '#14b8a6',
    description: 'Defense nodes responding to objections',
    icon: '🛡️',
  },
  question: {
    label: 'Question',
    prefix: 'Q',
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-300',
    darkBg: 'dark:bg-orange-950/40',
    darkBorder: 'dark:border-orange-700',
    darkText: 'dark:text-orange-300',
    dot: '#f97316',
    description: 'Open inquiry nodes',
    icon: '❓',
  },
  answered_question: {
    label: 'Answer',
    prefix: 'AQ',
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    border: 'border-indigo-300',
    darkBg: 'dark:bg-indigo-950/40',
    darkBorder: 'dark:border-indigo-700',
    darkText: 'dark:text-indigo-300',
    dot: '#6366f1',
    description: 'Closed inquiry — answered questions',
    icon: '💡',
  },
};

export interface EdgeConfig {
  label: string;
  color: string;       // tailwind
  hex: string;         // for react-flow
  dashArray?: string;
  description: string;
}

export const EDGE_CONFIG: Record<EdgeType, EdgeConfig> = {
  mentions: {
    label: 'mentions',
    color: 'text-gray-500',
    hex: '#94a3b8',
    dashArray: '4 4',
    description: 'Node references another node inline in its text',
  },
  derives_from: {
    label: 'derives from',
    color: 'text-blue-500',
    hex: '#3b82f6',
    description: 'Node logically derives from another internal node',
  },
  attacks: {
    label: 'attacks',
    color: 'text-rose-500',
    hex: '#f43f5e',
    description: 'Objection attacks a claim or inference',
  },
  defends: {
    label: 'defends',
    color: 'text-teal-500',
    hex: '#14b8a6',
    description: 'Response defends against an objection',
  },
  answers: {
    label: 'answers',
    color: 'text-indigo-500',
    hex: '#6366f1',
    description: 'Answered question closes an open inquiry',
  },
  cites: {
    label: 'cites',
    color: 'text-orange-500',
    hex: '#f97316',
    dashArray: '6 3',
    description: 'Node cites an external source or internal reference',
  },
};

export const LAYER_ORDER: NodeLayer[] = [
  'assumption', 'statement', 'inference', 'conclusion', 'objection', 'response', 'question', 'answered_question'
];
