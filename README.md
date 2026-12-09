# BriefReady

**Turn one pasted project request into an editable brief that admits what it doesn't know.**

> **Golden rule:** Never present an assumption as a fact.

---

## 1. Problem
Freelance web developers, designers, and small studios receive project requests as unstructured emails or chat messages. Clients frequently use vague phrases (*"modern"*, *"simple"*, *"ASAP"*), omit critical details (budget, hosting, revisions, content readiness), or contradict themselves across paragraphs. Standard tools and templates often tempt teams to fill in the blanks silently, creating scope misunderstandings before work even begins.

## 2. Target Users
- Freelance web designers and developers scoping incoming client leads
- Small digital agencies preparing kickoff briefs and clarifying questions
- Product/project leads turning raw stakeholder notes into confirmed deliverables

## 3. Core Workflow
1. **Paste**: Paste an email, chat message, or project note (or load one of the 3 built-in samples: *Vague*, *Detailed*, *Contradictory*).
2. **Review & Source Trace**: Inspect all 12 standardized checks side by side with the original text. Click any finding, contradiction quote, or flagged vague term to highlight and scroll to its exact phrase in the original message.
3. **Edit, Clarify & Copy**:
   - Override any label (*Confirmed* / *Unclear* / *Missing*) or delete a wrong finding.
   - Review and edit the generated brief and deliverables checklist (built strictly from *Confirmed* items; everything else stays `"To be confirmed"`).
   - Send up to 7 prioritized client questions (*Scope → Deadline → Content → Other*).
   - Paste client replies into the **Client Reply Loop** to confirm items while keeping `"From client reply"` provenance visually separate from original quotes.
   - Copy the brief or questions with all edits included.

## 4. Architecture & Folder Structure
```
/
├── index.html                  # Document shell & typography (Fraunces, Plus Jakarta Sans, IBM Plex Mono)
├── package.json                # Vite, React, TypeScript, Tailwind CSS, Vitest
├── src/
│   ├── types/brief.ts          # Domain data models (Finding, QuoteMatch, ContradictionWarning, EditableBrief)
│   ├── data/samples.ts         # Built-in Vague, Detailed, and Contradictory sample requests
│   ├── engine/
│   │   ├── categories.ts       # 12 standardized checks and question priority ordering
│   │   ├── extractor.ts        # Browser-only rule-based extractor, negation handler, contradiction detector
│   │   └── extractor.test.ts   # Vitest unit tests covering all rules and edge cases
│   ├── components/
│   │   ├── Header.tsx          # Navigation bar
│   │   ├── Footer.tsx          # Local-only privacy footer
│   │   ├── StatusBadge.tsx     # Accessible text + pastel color status indicators
│   │   ├── PasteScreen.tsx     # Request intake, samples, validation alerts, 12-check overview
│   │   ├── SourcePane.tsx      # Sticky original request viewer with exact-offset phrase highlighting
│   │   ├── FindingsPane.tsx    # 12 checks, contradiction warnings, vague term flags, overrides
│   │   ├── BriefPane.tsx       # Editable brief, deliverables checklist, exclusions, copy button
│   │   ├── QuestionsPane.tsx   # Prioritized questions + Client Reply Loop
│   │   ├── ReviewWorkspace.tsx # Split-pane Review & Brief container
│   │   ├── ReadmeView.tsx      # In-app documentation view
│   │   └── TestFormView.tsx    # Printable & copyable user testing session form
│   ├── App.tsx                 # Client-side state orchestration
│   └── main.tsx                # React mount
└── README.md                   # Repository documentation
```

## 5. Technical Decisions
- **Zero AI / Zero Backend**: All parsing is deterministic TypeScript running locally in the browser. No API keys, no network calls, no login.
- **Exact-Offset Sentence Segmentation**: `segmentSentences` preserves `[startIndex, endIndex]` indices against `analyzedText`, ensuring source tracing highlights exact phrases without fuzzy drift.
- **Clause-Level Negation Isolation**: Phrases like *"no payment feature"* or *"no login needed"* are parsed in negated clause scope and logged under **Explicit Exclusions** rather than requested features.
- **Contradiction Neutrality**: Conflicting statements (e.g., *"one-page site"* alongside *"separate About, Services, Pricing, and Contact pages"*) display both quotes and keep the category *Unclear* until the client resolves it.

## 6. Libraries Used
- **React 19** & **React DOM** — UI rendering
- **TypeScript** — Static type safety across extraction rules and UI state
- **Vite** — Build and local development server
- **Tailwind CSS v4** — Utility styling and warm pastel editorial palette
- **Lucide React** — Functional affordance icons
- **Vitest** — Unit testing framework for extraction rules

## 7. AI Tools Used
- `[To be filled in by author: list AI coding/design assistants used and how their output was reviewed]`

## 8. Privacy & Security
- Pasted text never leaves the user's browser (`no fetch`, `no localStorage persistence of client text`, `no telemetry`, `no accounts`).
- A **Clear all** button wipes all pasted text, findings, edits, and client replies from memory immediately.
- React renders all user-supplied text safely via JSX text nodes (no raw HTML injection).

## 9. Accessibility
- Every status label (*Confirmed*, *Unclear*, *Missing*, *Contradiction*, *From client reply*) pairs soft pastel color with explicit uppercase text and icons so state is never conveyed by hue alone.
- Full keyboard navigation, visible focus rings, semantic landmarks (`<header>`, `<main>`, `<aside>`, `<footer>`), and responsive stacked layout on mobile screens.

## 10. Human Oversight
- Extraction output is a starting draft for human review, never an uneditable verdict.
- Reviewers can override any category's label, remove false-positive findings, edit question wording, and edit any field or deliverable in the brief before copying.

## 11. Known Limitations
- Extraction rules are tuned for English website and web-product requests; non-English and non-website inputs are flagged and paused rather than guessed.
- Highly unusual phrasing or implicit domain slang may be marked *Unclear* or *Missing* until a human reviewer overrides it or confirms via client reply.

## 12. Roadmap
- `[To be filled in: e.g., customizable category checklists, Markdown/PDF export, additional language rule packs]`

---

## User Research & Testing Log *(Blanks for your sessions)*
Use the built-in **Test form** page in the app (`Test form` in the top navigation) to run live sessions without inventing data.

- **Participants tested:** `[e.g., P1–P5 — fill in after sessions]`
- **Key findings & friction points:** `[Fill in from session debriefs]`
- **Changes made from testing:** `[Fill in iterations after testing]`
- **Team contributions:** `[Fill in names and responsibilities]`

---

## Local Development & Tests
```bash
npm install
npm test        # Run extraction engine unit tests
npm run lint    # TypeScript type-check
npm run build   # Production static build in dist/
```
