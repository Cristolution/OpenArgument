---
name: argument-generator
description: Generate structured arguments in the OpenArgument markdown format used by this project. Trigger whenever the user wants to create, build, extend, or scaffold an argument document — including phrases like "generate arguments", "create argument", "build argument", "add argument", "extend argument", "draft argument", "scaffold argument", or when working with argument mapping, logical reasoning, or debate structures. Also trigger when the user asks to generate inference rules, objections, responses, conclusions, or any argument node type (Assumptions, Statements, Inferences, Conclusions, Objections, Responses, Questions).
---

# Argument Generator

Generate structured arguments in the OpenArgument markdown format used by this project. This skill produces complete, well-structured argument documents with proper YAML frontmatter, all node layers (Assumptions, Statements, Inferences, Conclusions, Objections, Responses, Questions), and correct syntax.

## OpenArgument Format Reference

### YAML Frontmatter
```yaml
---
id: arg-xxx
title: Argument Title
version: 1.0
tags: [tag1, tag2]
field: domain
created: YYYY-MM-DD
---
```

### Node Syntax

**Simple nodes** (single line):
```
# Assumptions
[A1] Text of assumption
[A2] Another assumption
```

**Block nodes** (multi-line with properties):
```
[P1]:
  text: inference text with [references] and → symbols
  derived_from: [A1, A2]
  refs: [https://example.com]

[O1]:
  target: [S1]
  type: epistemic
  text: Objection text
  tags: [circular_reasoning]
```

### Node Layers

| Layer | Prefix | Description |
|-------|--------|-------------|
| Assumption | A | Background beliefs taken as given |
| Statement | S | Atomic reusable propositions |
| Inference | P | Logical reasoning units (premises → conclusion) |
| Conclusion | C | Derived claims and final positions |
| Objection | O | Attacks on claims/inferences |
| Response | R | Defenses against objections |
| Question | Q | Open inquiry nodes |
| Answered Question | AQ | Closed inquiries |

### Key Syntax Rules
- `[Xn]` — Reference to another node (e.g., `[P1]`, `[S2]`)
- `// text` — Inline comment
- `/* ... */` — Block comment
- `derived_from: [X1, X2]` — Internal dependencies
- `refs: [https://...]` — External URL citations
- `target: [Xn]` — Attack/defend target
- `answers: [Qn]` — Closes a question
- `type:` — Objection type (epistemic, logical, alternative_explanation)
- `tags: [tag1, tag2]` — Node labels

### Logic Symbols Available
Quantifiers: ∀ ∃ ∄ ∁
Connectives: → ↔ ⟹ ⟺ ∧ ∨ ¬ ⊻ ⊼ ⊕ ⊓ ⊔ ⊃
Modal: ◇ □ ◊ ■ ◯
Proof: ⊢ ⊨ ⊩ ⊬ ⊭ ⊥ ⊤ ∴ ∵ ⟡
Relations: ≡ ≢ ≠ ≈ ≅ ∝ ⊙
Set: ∈ ∉ ∋ ⊂ ⊄ ⊆ ⊇ ∩ ∪ ∖ ∅ ℘ ×
Comparison: < > ≤ ≥ ≪ ≫ ⊧
Structural: ⟨ ⟩ ⟪ ⟫ ⌊ ⌋ ⌈ ⌉ ⟦ ⟧
Greek: α β γ δ ε λ μ π σ φ ψ ω
Temporal: G F X U R W
Misc: ℵ ℵ₀ ∇ ∂ ∞ ∫ ⊏ ⊑ ⊰ ⊱ ⊷ ↦ ⟶

## Generating Arguments

### Process
1. **Identify the thesis** — What is the main claim to argue?
2. **Map prerequisites** — What assumptions and statements underpin it?
3. **Build inferences** — What logical steps lead from assumptions to conclusion?
4. **Anticipate objections** — What could go wrong? What attacks the reasoning?
5. **Craft responses** — How do the inferences hold against objections?
6. **Add questions** — What remains open? What needs investigation?

### Output Structure
Always produce a complete, ready-to-use argument document:
1. YAML frontmatter with appropriate metadata
2. Assumptions section (foundation)
3. Statements section (atomic facts)
4. Inferences section (reasoning chains with derived_from)
5. Conclusions section (final claims)
6. Objections section (attacks on weak points)
7. Responses section (defenses)
8. Questions section (open inquiries)

### Quality Guidelines
- **Coherence** — Every `derived_from` reference must exist as a prior node
- **Completeness** — Conclusions should follow logically from inferences
- **Balanced objections** — Include strongest counterarguments, not strawmen
- **References** — Add real or plausible refs for external claims
- **Realism** — Use actual domain terminology, not generic placeholder text

### Constraints
- Never generate harmful, deceptive, or misleading arguments
- If the user provides a topic, generate honest arguments on both sides
- Mark speculative content as assumption-based
- Do not fabricate external references as fact — use `[example.com]` style placeholders

## Reading Existing Arguments

When the user asks to extend or modify an existing argument, first read the current document from the store to understand its structure and node IDs. The default source is in `src/store/useStore.ts` (DEFAULT_SOURCE constant). Use the existing node IDs to ensure new nodes reference correctly.