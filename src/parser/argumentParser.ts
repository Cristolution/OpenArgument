import { ArgDocument, ArgNode, ArgEdge, NodeLayer, ParsedSegment, Warning, EdgeType } from '../types/argument';

// ─── Layer prefix mapping ──────────────────────────────────────────────────────
const PREFIX_TO_LAYER: Record<string, NodeLayer> = {
  A: 'assumption',
  S: 'statement',
  P: 'inference',
  C: 'conclusion',
  O: 'objection',
  R: 'response',
  Q: 'question',
  AQ: 'answered_question',
};

// ─── Symbol map for rendering ──────────────────────────────────────────────────
export const LOGIC_SYMBOLS: Record<string, { display: string; meaning: string; category: string }> = {
  // Quantifiers
  '∀': { display: '∀', meaning: 'Universal quantifier — "for all"', category: 'quantifier' },
  '∃': { display: '∃', meaning: 'Existential quantifier — "there exists"', category: 'quantifier' },
  '∄': { display: '∄', meaning: 'Non-existence — "there does not exist"', category: 'quantifier' },
  '∁': { display: '∁', meaning: 'Complement of a set', category: 'quantifier' },

  // Connectives
  '→': { display: '→', meaning: 'Implication — "if...then"', category: 'connective' },
  '↔': { display: '↔', meaning: 'Biconditional — "if and only if"', category: 'connective' },
  '⟹': { display: '⟹', meaning: 'Strict implication', category: 'connective' },
  '⟺': { display: '⟺', meaning: 'Strict biconditional', category: 'connective' },
  '∧': { display: '∧', meaning: 'Conjunction — "and"', category: 'connective' },
  '∨': { display: '∨', meaning: 'Disjunction — "or"', category: 'connective' },
  '¬': { display: '¬', meaning: 'Negation — "not"', category: 'connective' },
  '⊻': { display: '⊻', meaning: 'Alternative denial (NAND)', category: 'connective' },
  '⊼': { display: '⊼', meaning: 'Joint denial (NOR)', category: 'connective' },
  '⊕': { display: '⊕', meaning: 'Exclusive or — "xor"', category: 'connective' },
  '⊓': { display: '⊓', meaning: 'Logical NAND', category: 'connective' },
  '⊔': { display: '⊔', meaning: 'Logical NOR', category: 'connective' },

  // Modal operators
  '◇': { display: '◇', meaning: 'Modal possibility — "possibly"', category: 'modal' },
  '□': { display: '□', meaning: 'Modal necessity — "necessarily"', category: 'modal' },
  '◊': { display: '◊', meaning: 'Weak possibility', category: 'modal' },
  '■': { display: '■', meaning: 'Weak necessity', category: 'modal' },
  '◯': { display: '◯', meaning: 'Next (temporal logic)', category: 'modal' },

  // Proof & entailment
  '⊢': { display: '⊢', meaning: 'Syntactic entailment — "proves"', category: 'proof' },
  '⊨': { display: '⊨', meaning: 'Semantic entailment — "models"', category: 'proof' },
  '⊩': { display: '⊩', meaning: 'Models / satisfies', category: 'proof' },
  '⊬': { display: '⊬', meaning: 'Not provable', category: 'proof' },
  '⊭': { display: '⊭', meaning: 'Does not model', category: 'proof' },
  '⊥': { display: '⊥', meaning: 'Contradiction / false', category: 'proof' },
  '⊤': { display: '⊤', meaning: 'Tautology / true', category: 'proof' },
  '∴': { display: '∴', meaning: 'Therefore — conclusion marker', category: 'proof' },
  '∵': { display: '∵', meaning: 'Because — reason marker', category: 'proof' },
  '⟡': { display: '⟡', meaning: 'Proof terminal', category: 'proof' },

  // Relations
  '≡': { display: '≡', meaning: 'Logical equivalence — "identical to"', category: 'relation' },
  '≢': { display: '≢', meaning: 'Not equivalent', category: 'relation' },
  '≠': { display: '≠', meaning: 'Not equal', category: 'relation' },
  '≈': { display: '≈', meaning: 'Approximately equal', category: 'relation' },
  '≅': { display: '≅', meaning: 'Approximately equal (alt)', category: 'relation' },
  '∝': { display: '∝', meaning: 'Proportional to', category: 'relation' },
  '⊙': { display: '⊙', meaning: 'Consistency / correspondence', category: 'relation' },

  // Set theory
  '∈': { display: '∈', meaning: 'Element of a set', category: 'set' },
  '∉': { display: '∉', meaning: 'Not an element of a set', category: 'set' },
  '∋': { display: '∋', meaning: 'Contains as element', category: 'set' },
  '⊂': { display: '⊂', meaning: 'Proper subset', category: 'set' },
  '⊄': { display: '⊄', meaning: 'Not a subset', category: 'set' },
  '⊆': { display: '⊆', meaning: 'Subset or equal', category: 'set' },
  '⊇': { display: '⊇', meaning: 'Superset or equal', category: 'set' },
  '⊃': { display: '⊃', meaning: 'Proper superset', category: 'set' },
  '∩': { display: '∩', meaning: 'Set intersection', category: 'set' },
  '∪': { display: '∪', meaning: 'Set union', category: 'set' },
  '∖': { display: '∖', meaning: 'Set difference', category: 'set' },
  '∅': { display: '∅', meaning: 'Empty set', category: 'set' },
  '℘': { display: '℘', meaning: 'Power set', category: 'set' },
  '×': { display: '×', meaning: 'Cartesian product', category: 'set' },

  // Comparison operators
  '<': { display: '<', meaning: 'Less than', category: 'comparison' },
  '>': { display: '>', meaning: 'Greater than', category: 'comparison' },
  '≤': { display: '≤', meaning: 'Less than or equal', category: 'comparison' },
  '≥': { display: '≥', meaning: 'Greater than or equal', category: 'comparison' },
  '≪': { display: '≪', meaning: 'Much less than', category: 'comparison' },
  '≫': { display: '≫', meaning: 'Much greater than', category: 'comparison' },
  '⊧': { display: '⊧', meaning: 'Models (satisfies)', category: 'comparison' },

  // Structural / brackets
  '⟨': { display: '⟨', meaning: 'Left angle bracket — tuple open', category: 'structural' },
  '⟩': { display: '⟩', meaning: 'Right angle bracket — tuple close', category: 'structural' },
  '⟪': { display: '⟪', meaning: 'Left double angle — term open', category: 'structural' },
  '⟫': { display: '⟫', meaning: 'Right double angle — term close', category: 'structural' },
  '⌊': { display: '⌊', meaning: 'Floor — greatest integer ≤', category: 'structural' },
  '⌋': { display: '⌋', meaning: 'Right floor', category: 'structural' },
  '⌈': { display: '⌈', meaning: 'Ceiling — least integer ≥', category: 'structural' },
  '⌉': { display: '⌉', meaning: 'Right ceiling', category: 'structural' },
  '⟦': { display: '⟦', meaning: 'Left semantic bracket', category: 'structural' },
  '⟧': { display: '⟧', meaning: 'Right semantic bracket', category: 'structural' },

  // Greek letters (commonly used in logic)
  'α': { display: 'α', meaning: 'Alpha — first-order variable', category: 'greek' },
  'β': { display: 'β', meaning: 'Beta — second variable', category: 'greek' },
  'γ': { display: 'γ', meaning: 'Gamma — formula variable', category: 'greek' },
  'δ': { display: 'δ', meaning: 'Delta — formula variable', category: 'greek' },
  'ε': { display: 'ε', meaning: 'Epsilon — arbitrary element', category: 'greek' },
  'λ': { display: 'λ', meaning: 'Lambda — abstraction / function', category: 'greek' },
  'μ': { display: 'μ', meaning: 'Mu — least fixed point', category: 'greek' },
  'π': { display: 'π', meaning: 'Pi — product / projection', category: 'greek' },
  'σ': { display: 'σ', meaning: 'Sigma — sum / substitution', category: 'greek' },
  'φ': { display: 'φ', meaning: 'Phi — arbitrary formula', category: 'greek' },
  'ψ': { display: 'ψ', meaning: 'Psi — arbitrary formula', category: 'greek' },
  'ω': { display: 'ω', meaning: 'Omega — natural numbers / limit ordinal', category: 'greek' },

  // Temporal operators
  'G': { display: 'G', meaning: 'Always (temporal globally)', category: 'temporal' },
  'F': { display: 'F', meaning: 'Eventually (temporal future)', category: 'temporal' },
  'X': { display: 'X', meaning: 'Next state (temporal)', category: 'temporal' },
  'U': { display: 'U', meaning: 'Until (temporal)', category: 'temporal' },
  'R': { display: 'R', meaning: 'Release (temporal)', category: 'temporal' },
  'W': { display: 'W', meaning: 'Weak until', category: 'temporal' },

  // Miscellaneous
  'ℵ': { display: 'ℵ', meaning: 'Aleph — infinite cardinal', category: 'misc' },
  'ℵ₀': { display: 'ℵ₀', meaning: 'Aleph-null — countable infinity', category: 'misc' },
  '∇': { display: '∇', meaning: 'Nabla — gradient / laplacian', category: 'misc' },
  '∂': { display: '∂', meaning: 'Partial derivative', category: 'misc' },
  '∞': { display: '∞', meaning: 'Infinity', category: 'misc' },
  '∫': { display: '∫', meaning: 'Integral', category: 'misc' },
  '⊏': { display: '⊏', meaning: 'Strict partial order', category: 'misc' },
  '⊑': { display: '⊑', meaning: 'Partial order', category: 'misc' },
  '⊰': { display: '⊰', meaning: 'Precedes', category: 'misc' },
  '⊱': { display: '⊱', meaning: 'Follows', category: 'misc' },
  '⊷': { display: '⊷', meaning: 'Preorder relation', category: 'misc' },
  '↦': { display: '↦', meaning: 'Maps to (function arrow)', category: 'misc' },
  '⟶': { display: '⟶', meaning: 'Long maps to', category: 'misc' },
  '⊢⊨': { display: '⊢⊨', meaning: 'Sound & complete', category: 'misc' },
};

// ─── Strip comments ────────────────────────────────────────────────────────────
function stripComments(text: string): string {
  // multiline first
  let result = text.replace(/\/\*[\s\S]*?\*\//g, '');
  // inline
  result = result.replace(/\/\/[^\n]*/g, '');
  return result;
}

// ─── Parse inline text into segments ──────────────────────────────────────────
export function parseInlineText(text: string): ParsedSegment[] {
  // Normalize parenthetical refs: (A1, A3, S1) → [A1] [A3] [S1] and (A1) → [A1]
  const normalized = text.replace(/\(([A-Z]{1,2}\d+(?:\s*,\s*[A-Z]{1,2}\d+)+)\)/g, (_, ids) =>
    ids.split(/\s*,\s*/).map(id => `[${id.trim()}]`).join(' ')
  ).replace(/\(([A-Z]{1,2}\d+)\)/g, '[$1]');

  const segments: ParsedSegment[] = [];
  // Match [ID] references or symbol chars
  const regex = /\[([A-Z]{1,2}\d+)\]|([∀∃∄→↔∧∨¬⊃⊕◇□◯⊢⊨⊥⊤≡≠∈∉⊂⊆∩∪∅∴∵≈])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', value: text.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      segments.push({ kind: 'ref', value: `[${match[1]}]`, refId: match[1] });
    } else if (match[2]) {
      segments.push({ kind: 'symbol', value: match[2] });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    segments.push({ kind: 'text', value: text.slice(lastIndex) });
  }
  return segments;
}

// ─── Parse bracket list like [S1, S2, https://...] ────────────────────────────
function parseBracketList(raw: string): string[] {
  const inner = raw.trim().replace(/^\[/, '').replace(/\]$/, '');
  return inner.split(',').map(s => s.trim()).filter(Boolean);
}

// ─── Parse YAML frontmatter ────────────────────────────────────────────────────
function parseFrontmatter(source: string): { metadata: ArgDocument['metadata']; rest: string } {
  const fm: ArgDocument['metadata'] = {};
  const fmMatch = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)/);
  if (!fmMatch) return { metadata: fm, rest: source };

  const yamlBlock = fmMatch[1];
  const rest = fmMatch[2];

  for (const line of yamlBlock.split('\n')) {
    const stripped = stripComments(line).trim();
    if (!stripped) continue;
    const colonIdx = stripped.indexOf(':');
    if (colonIdx === -1) continue;
    const key = stripped.slice(0, colonIdx).trim();
    const val = stripped.slice(colonIdx + 1).trim();
    if (key === 'id') fm.id = val;
    else if (key === 'title') fm.title = val;
    else if (key === 'version') fm.version = val;
    else if (key === 'field') fm.field = val;
    else if (key === 'created') fm.created = val;
    else if (key === 'updated') fm.updated = val;
    else if (key === 'tags') {
      fm.tags = parseBracketList(val);
    }
  }
  return { metadata: fm, rest };
}

// ─── Determine layer from prefix ──────────────────────────────────────────────
function getLayer(id: string): NodeLayer {
  const prefixMatch = id.match(/^([A-Z]+)\d+$/);
  if (!prefixMatch) return 'statement';
  return PREFIX_TO_LAYER[prefixMatch[1]] || 'statement';
}

// ─── Main parser ──────────────────────────────────────────────────────────────
export function parseArgument(source: string): ArgDocument {
  const { metadata, rest } = parseFrontmatter(source);
  const nodes: ArgNode[] = [];
  const edges: ArgEdge[] = [];
  const warnings: Warning[] = [];
  const nodeMap = new Map<string, ArgNode>();

  // Split into sections by # headings
  const lines = rest.split('\n');
  let currentNodeId: string | null = null;
  let currentNodeLines: string[] = [];
  let currentIsBlockNode = false;
  let lineNumber = 0;

  // Simple statement tracking: id -> accumulated text
  const simpleStatementTexts: Record<string, { text: string; layer: NodeLayer; startLine: number }> = {};

  // Block node raw lines
  const rawBlocks: Array<{ id: string; lines: string[]; startLine: number }> = [];

  // Section tracking
  let currentSection: NodeLayer | null = null;

  const SECTION_MAP: Record<string, NodeLayer> = {
    'assumptions': 'assumption',
    'statements': 'statement',
    'inferences': 'inference',
    'conclusions': 'conclusion',
    'objections': 'objection',
    'responses': 'response',
    'questions': 'question',
  };

  function flushBlock() {
    if (currentNodeId && currentNodeLines.length > 0) {
      rawBlocks.push({ id: currentNodeId, lines: [...currentNodeLines], startLine: lineNumber - currentNodeLines.length });
    }
    // Also clear any simple statement that was registered for this ID to avoid duplicates
    if (currentNodeId && currentNodeId in simpleStatementTexts) {
      delete simpleStatementTexts[currentNodeId];
    }
    currentNodeId = null;
    currentNodeLines = [];
    currentIsBlockNode = false;
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const strippedLine = stripComments(rawLine);
    const trimmed = strippedLine.trim();
    lineNumber = i + 1;

    // Section heading
    if (trimmed.startsWith('#')) {
      if (currentIsBlockNode) {
        flushBlock();
      }
      currentNodeId = null; // stop simple statement continuation
      const heading = trimmed.replace(/^#+\s*/, '').toLowerCase();
      for (const [key, layer] of Object.entries(SECTION_MAP)) {
        if (heading.includes(key)) {
          currentSection = layer;
          break;
        }
      }
      continue;
    }

    // Block node header: [P1]: or [C1]:
    const blockNodeMatch = trimmed.match(/^\[([A-Z]{1,2}\d+)\]\s*:/);
    if (blockNodeMatch) {
      flushBlock();
      currentNodeId = blockNodeMatch[1];
      currentIsBlockNode = true;
      continue;
    }

    // Simple statement: [S1] text
    const simpleMatch = trimmed.match(/^\[([A-Z]{1,2}\d+)\]\s+(.+)/);
    if (simpleMatch && currentSection && !currentIsBlockNode && trimmed) {
      const id = simpleMatch[1];
      const text = simpleMatch[2];
      const layer = getLayer(id);
      simpleStatementTexts[id] = { text, layer, startLine: lineNumber };
      // Track this so following indented lines continue this statement
      currentNodeId = id;
      continue;
    }

    // Continuation of a simple statement (any indented line that isn't a block/node header, section, or English translation)
    // Skip lines starting with underscore + ID pattern like _P1: or _S1: (English translations)
    // If a continuation line looks like a block key:value, switch to block mode
    if (currentNodeId && !currentIsBlockNode && trimmed && !trimmed.match(/^\[([A-Z]{1,2}\d+)\]/) && !trimmed.startsWith('#') && !trimmed.match(/^\[([A-Z]{1,2}\d+)\]\s*:/) && !trimmed.match(/^_[A-Z]{1,2}\d+:/)) {
      // If it looks like a block key:value, switch to block mode
      if (trimmed.match(/^[a-zA-Z_][a-zA-Z0-9_]*\s*:/)) {
        // Flush any pending simple statement before switching to block mode
        if (currentNodeId && currentNodeId in simpleStatementTexts) {
          const { text, layer, startLine } = simpleStatementTexts[currentNodeId];
          rawBlocks.push({ id: currentNodeId, lines: [`text: ${text}`], startLine });
          delete simpleStatementTexts[currentNodeId];
        }
        currentNodeLines = [];
        currentIsBlockNode = true;
        currentNodeId = null; // prevent flushBlock from pushing duplicate when section heading arrives
        currentNodeLines.push(strippedLine);
      } else if (currentNodeId in simpleStatementTexts) {
        simpleStatementTexts[currentNodeId].text += ' ' + trimmed;
      }
      continue;
    }

    // Content of current block node (block format with key: value)
    if (currentIsBlockNode && currentNodeId && trimmed) {
      currentNodeLines.push(strippedLine);
    }
  }
  flushBlock();

  // Process simple statements — ids come from the map keys
  for (const [id, s] of Object.entries(simpleStatementTexts)) {
    const node: ArgNode = {
      id,
      layer: s.layer,
      text: s.text,
      parsedText: parseInlineText(s.text),
      lineNumber: s.startLine,
      warnings: [],
    };
    nodes.push(node);
    nodeMap.set(id, node);
  }

  // Process block nodes
  for (const block of rawBlocks) {
    const layer = getLayer(block.id);
    const node: ArgNode = {
      id: block.id,
      layer,
      text: '',
      parsedText: [],
      lineNumber: block.startLine,
      warnings: [],
    };

    // Parse key: value pairs from block lines
    for (const line of block.lines) {
      const kv = line.match(/^\s+([\w_]+)\s*:\s*(.+)/);
      if (!kv) continue;
      const key = kv[1].trim();
      const val = kv[2].trim();

      if (key === 'text') {
        node.text = val;
        node.parsedText = parseInlineText(val);
      } else if (key === 'refs') {
        node.refs = parseBracketList(val);
      } else if (key === 'derived_from') {
        node.derived_from = parseBracketList(val);
      } else if (key === 'target' || key === 'targets') {
        node.target = parseBracketList(val);
      } else if (key === 'answers') {
        node.answers = parseBracketList(val);
      } else if (key === 'tags') {
        node.tags = parseBracketList(val);
      } else if (key === 'type') {
        node.type = val;
      }
    }

    nodes.push(node);
    nodeMap.set(block.id, node);
  }

  // ─── Edge building (after all nodes are known) ────────────────────────────
  const edgeId = () => `e-${Math.random().toString(36).slice(2, 8)}`;

  function addEdge(source: string, target: string, edgeType: EdgeType, label: string) {
    edges.push({ id: edgeId(), source, target, edgeType, label });
  }

  function checkRef(nodeId: string, refId: string) {
    if (!nodeMap.has(refId)) {
      const msg = `Node [${nodeId}] references [${refId}] which is not defined`;
      warnings.push({ nodeId, refId, message: msg });
      const n = nodeMap.get(nodeId);
      if (n) n.warnings = [...(n.warnings || []), msg];
    }
  }

  for (const node of nodes) {
    // Inline text refs → "mentions"
    for (const seg of node.parsedText) {
      if (seg.kind === 'ref' && seg.refId && seg.refId !== node.id) {
        checkRef(node.id, seg.refId);
        addEdge(node.id, seg.refId, 'mentions', 'mentions');
      }
    }

    // derived_from → "derives from"
    if (node.derived_from) {
      for (const ref of node.derived_from) {
        if (!ref.startsWith('http')) {
          checkRef(node.id, ref);
          addEdge(node.id, ref, 'derives_from', 'derives from');
        }
      }
    }

    // refs → "cites" (external)
    if (node.refs) {
      for (const ref of node.refs) {
        if (ref.startsWith('http')) {
          edges.push({
            id: edgeId(),
            source: node.id,
            target: `ext:${ref}`,
            edgeType: 'cites',
            label: 'cites',
          });
        } else {
          checkRef(node.id, ref);
          addEdge(node.id, ref, 'cites', 'cites');
        }
      }
    }

    // target → "attacks" or "defends"
    if (node.target) {
      for (const ref of node.target) {
        checkRef(node.id, ref);
        const edgeType: EdgeType = node.layer === 'response' ? 'defends' : 'attacks';
        const label = node.layer === 'response' ? 'defends' : 'attacks';
        addEdge(node.id, ref, edgeType, label);
      }
    }

    // answers → "answers"
    if (node.answers) {
      for (const ref of node.answers) {
        checkRef(node.id, ref);
        addEdge(node.id, ref, 'answers', 'answers');
      }
    }
  }

  return { metadata, nodes, edges, warnings, rawSource: source };
}
