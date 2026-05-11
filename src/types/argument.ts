export type NodeLayer = 'assumption' | 'statement' | 'inference' | 'conclusion' | 'objection' | 'response' | 'question' | 'answered_question';

export type EdgeType = 'mentions' | 'derives_from' | 'attacks' | 'defends' | 'answers' | 'cites';

export interface ArgNode {
  id: string;           // e.g. "A1", "S1", "P1", "C1", "O1", "R1", "Q1", "AQ1"
  layer: NodeLayer;
  text: string;         // raw text with inline refs preserved
  parsedText: ParsedSegment[]; // tokenized segments
  refs?: string[];      // external URLs
  derived_from?: string[]; // internal IDs
  target?: string[];    // for O and R nodes
  answers?: string[];   // for AQ nodes
  tags?: string[];
  type?: string;        // objection type: epistemic, logical, etc.
  lineNumber?: number;
  warnings?: string[];  // broken ref warnings
}

export interface ParsedSegment {
  kind: 'text' | 'ref' | 'symbol' | 'comment';
  value: string;
  refId?: string;       // resolved node id if kind === 'ref'
}

export interface ArgEdge {
  id: string;
  source: string;
  target: string;
  edgeType: EdgeType;
  label: string;
}

export interface ArgDocument {
  metadata: {
    id?: string;
    title?: string;
    version?: string;
    tags?: string[];
    field?: string;
    created?: string;
    updated?: string;
  };
  nodes: ArgNode[];
  edges: ArgEdge[];
  warnings: Warning[];
  rawSource: string;
}

export interface Warning {
  nodeId: string;
  message: string;
  refId: string;
}
