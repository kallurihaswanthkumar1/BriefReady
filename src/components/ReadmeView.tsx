import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface ReadmeViewProps {
  onBackToPaste: () => void;
}

export const ReadmeView: React.FC<ReadmeViewProps> = ({ onBackToPaste }) => {
  return (
    <main className="max-w-[820px] mx-auto px-4 sm:px-6 pt-10 pb-14 space-y-8">
      <div>
        <button
          type="button"
          onClick={onBackToPaste}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C5951] hover:text-[#1D1C19] mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to workspace</span>
        </button>

        <p className="font-mono-label text-[11px] tracking-[0.16em] uppercase text-[#7A766C] mb-2">
          DOCUMENTATION
        </p>
        <h1 className="font-serif-display text-[2.2rem] sm:text-[2.7rem] leading-tight text-[#1D1C19] mb-3">
          BriefReady README
        </h1>
        <p className="text-[15px] text-[#5C5951] leading-relaxed">
          Golden rule: <strong>never present an assumption as a fact</strong>. Everything pasted
          stays in your browser and is analyzed deterministically with zero AI APIs, accounts, or
          network uploads.
        </p>
      </div>

      <article className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-6 sm:p-8 space-y-7 text-[14.5px] leading-[1.7] text-[#2A2824]">
        <section className="space-y-2">
          <h2 className="font-serif-display text-[1.25rem] font-semibold text-[#1D1C19]">
            1. Problem &amp; Users
          </h2>
          <p>
            Freelance web designers, small agencies, and product leads often receive messy intake
            messages via email or chat. Turning those notes into a project brief usually tempts
            tools to fill in blanks silently—leading to scope creep, missed launch dates, and
            disputes over what was promised.
          </p>
          <p>
            <strong>Primary users:</strong> Freelance web developers, studio producers, and
            independent designers preparing quotes or kickoff briefs from raw client messages.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif-display text-[1.25rem] font-semibold text-[#1D1C19]">
            2. Workflow
          </h2>
          <ol className="list-decimal list-inside space-y-1.5 text-[#423F38]">
            <li>
              <strong>Paste:</strong> Paste a client email, chat message, or try the Vague,
              Detailed, or Contradictory sample requests.
            </li>
            <li>
              <strong>Review &amp; Trace:</strong> Inspect all 12 checks alongside the original text.
              Click any finding, contradiction quote, or flagged vague term to highlight its exact
              phrase in the source. Correct any label or remove wrong findings.
            </li>
            <li>
              <strong>Brief &amp; Client Reply Loop:</strong> Copy the editable brief (built strictly
              from Confirmed items; everything else stays &ldquo;To be confirmed&rdquo;) and up to 7
              prioritized client questions. Paste client replies back in to confirm items while
              keeping original quotes separate.
            </li>
          </ol>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif-display text-[1.25rem] font-semibold text-[#1D1C19]">
            3. Architecture &amp; Technical Decisions
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-[#423F38]">
            <li>
              <strong>Static client-side SPA:</strong> React + TypeScript + Vite + Tailwind CSS. Zero
              backend, zero database, zero external API calls.
            </li>
            <li>
              <strong>Deterministic rule engine:</strong> Sentence/clause segmentation preserves
              exact character offsets (<code className="font-mono-label text-[12px]">startIndex</code>,{' '}
              <code className="font-mono-label text-[12px]">endIndex</code>) for source tracing.
            </li>
            <li>
              <strong>Negation isolation:</strong> Clauses containing negations (&ldquo;no payment
              feature&rdquo;, &ldquo;without login&rdquo;) are excluded from requested features and
              recorded separately as explicit exclusions.
            </li>
            <li>
              <strong>Contradiction neutrality:</strong> Conflicting rules (e.g., &ldquo;one-page
              site&rdquo; + &ldquo;separate pages&rdquo;) surface both quotes side-by-side and keep
              the category Unclear until the client decides.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif-display text-[1.25rem] font-semibold text-[#1D1C19]">
            4. Libraries, Privacy, Security &amp; Accessibility
          </h2>
          <p>
            <strong>Libraries:</strong> React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons,
            and Vitest for extraction unit tests.
          </p>
          <p>
            <strong>Privacy &amp; Security:</strong> No analytics, no cookies, no server storage, no
            LLM keys. A &ldquo;Clear all&rdquo; button resets all in-memory state immediately.
          </p>
          <p>
            <strong>Accessibility:</strong> Semantic landmarks, keyboard-focusable controls with
            visible focus rings, WCAG AA contrast, and status labels conveyed via explicit text and
            icons in addition to pastel color.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif-display text-[1.25rem] font-semibold text-[#1D1C19]">
            5. Human Oversight, Known Limitations &amp; Roadmap
          </h2>
          <p>
            <strong>Human oversight:</strong> Every extracted label can be overridden
            (Confirmed / Unclear / Missing), wrong findings can be removed, and brief text is fully
            editable before copying.
          </p>
          <p>
            <strong>Known limitations:</strong> Rule-based English pattern matching may miss unusual
            phrasings or domain-specific jargon outside website projects; non-English and
            non-website inputs are flagged rather than guessed.
          </p>
          <p>
            <strong>Roadmap:</strong> Custom team check templates, Markdown/PDF export presets, and
            optional multi-language rule packs.
          </p>
        </section>

        <section className="rounded-xl border border-dashed border-[#D3CDC0] bg-[#F8F6F0] p-4 space-y-2">
          <h2 className="font-serif-display text-[1.1rem] font-semibold text-[#1D1C19]">
            6. User Research, Test Results &amp; Team Contributions (To be filled in)
          </h2>
          <p className="text-[13px] text-[#5C5951]">
            <strong>AI tools used:</strong> [Fill in AI coding/design tools used during your build]
          </p>
          <p className="text-[13px] text-[#5C5951]">
            <strong>User testing results:</strong> [Fill in findings from sessions using the Test
            form]
          </p>
          <p className="text-[13px] text-[#5C5951]">
            <strong>Team contributions:</strong> [Fill in author / team member roles]
          </p>
        </section>
      </article>
    </main>
  );
};
