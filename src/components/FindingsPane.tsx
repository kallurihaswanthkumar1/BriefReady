import React, { useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  RotateCcw,
  Trash2,
  ArrowRight,
  Ban,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import {
  CategoryId,
  ContradictionWarning,
  Finding,
  FindingLabel,
  VagueTermFlag,
} from '../types/brief';
import { HighlightRange } from './SourcePane';
import { StatusBadge } from './StatusBadge';

interface FindingsPaneProps {
  findings: Finding[];
  vagueTerms: VagueTermFlag[];
  contradictions: ContradictionWarning[];
  activeHighlight: HighlightRange | null;
  onHighlight: (range: HighlightRange) => void;
  onOverrideLabel: (category: CategoryId, label: FindingLabel) => void;
  onDeleteFinding: (category: CategoryId) => void;
  onRestoreFinding: (category: CategoryId) => void;
  onJumpToQuestions: () => void;
}

export const FindingsPane: React.FC<FindingsPaneProps> = ({
  findings,
  vagueTerms,
  contradictions,
  activeHighlight,
  onHighlight,
  onOverrideLabel,
  onDeleteFinding,
  onRestoreFinding,
  onJumpToQuestions,
}) => {
  const [filter, setFilter] = useState<'all' | FindingLabel>('all');

  const activeFindings = findings.filter((f) => !f.isDeleted);
  const deletedFindings = findings.filter((f) => f.isDeleted);

  const counts = {
    all: activeFindings.length,
    confirmed: activeFindings.filter((f) => f.label === 'confirmed').length,
    unclear: activeFindings.filter((f) => f.label === 'unclear').length,
    missing: activeFindings.filter((f) => f.label === 'missing').length,
  };

  const visibleFindings = findings.filter((f) => {
    if (f.isDeleted) return true;
    if (filter === 'all') return true;
    return f.label === filter;
  });

  return (
    <div className="space-y-6">
      {/* Contradiction warnings */}
      {contradictions.length > 0 && (
        <section
          aria-label="Contradiction warnings"
          className="rounded-2xl border border-[#F0C1B7] bg-[#FCEAE6]/80 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#9E2F1E] shrink-0" aria-hidden="true" />
              <h3 className="font-serif-display text-[1.05rem] font-semibold text-[#6B190D]">
                {contradictions.length} Contradiction{contradictions.length > 1 ? 's' : ''} detected
              </h3>
            </div>
            <button
              type="button"
              onClick={onJumpToQuestions}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#7A2013] hover:text-[#4F1209] underline underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded"
            >
              <span>Resolve in client questions</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="text-[13px] text-[#7A2013]">
            BriefReady shows both conflicting statements and never picks one. Ask the client before
            finalizing scope.
          </p>

          <div className="space-y-3">
            {contradictions.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[#ECC0B6] bg-[#FCFBF8] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[#1D1C19]">{c.title}</span>
                  <StatusBadge label="contradiction" compact />
                </div>
                <p className="text-[12.5px] text-[#5C5951]">{c.explanation}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onHighlight({
                        startIndex: c.quoteA.startIndex,
                        endIndex: c.quoteA.endIndex,
                        tone: 'contradiction',
                        label: `${c.title} (Statement A)`,
                      })
                    }
                    className="text-left rounded-lg border border-[#E4DFD4] bg-[#F8F6F0] hover:bg-[#F3ECE6] p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
                  >
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.1em] text-[#9E2F1E] block mb-1">
                      Statement A · Click to trace
                    </span>
                    <span className="text-[12.5px] text-[#1D1C19] italic">
                      &ldquo;{c.quoteA.quote}&rdquo;
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onHighlight({
                        startIndex: c.quoteB.startIndex,
                        endIndex: c.quoteB.endIndex,
                        tone: 'contradiction',
                        label: `${c.title} (Statement B)`,
                      })
                    }
                    className="text-left rounded-lg border border-[#E4DFD4] bg-[#F8F6F0] hover:bg-[#F3ECE6] p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
                  >
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.1em] text-[#9E2F1E] block mb-1">
                      Statement B · Click to trace
                    </span>
                    <span className="text-[12.5px] text-[#1D1C19] italic">
                      &ldquo;{c.quoteB.quote}&rdquo;
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Vague terms flagged */}
      {vagueTerms.length > 0 && (
        <section
          aria-label="Flagged vague terms"
          className="rounded-2xl border border-[#EED296] bg-[#FDF2D9]/65 p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#895608] shrink-0" aria-hidden="true" />
              <h3 className="font-serif-display text-[1.05rem] font-semibold text-[#5E3A04]">
                {vagueTerms.length} Vague term{vagueTerms.length > 1 ? 's' : ''} flagged
              </h3>
            </div>
            <span className="font-mono-label text-[11px] text-[#895608]">
              Click any term to highlight
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {vagueTerms.map((vt) => {
              const isActive =
                activeHighlight?.startIndex === vt.startIndex &&
                activeHighlight?.endIndex === vt.endIndex;
              return (
                <button
                  key={vt.id}
                  type="button"
                  onClick={() =>
                    onHighlight({
                      startIndex: vt.startIndex,
                      endIndex: vt.endIndex,
                      tone: 'vague',
                      label: `Vague term "${vt.term}"`,
                    })
                  }
                  className={`text-left rounded-xl border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                    isActive
                      ? 'border-[#C6891B] bg-[#FCFBF8] ring-1 ring-[#C6891B]'
                      : 'border-[#E9D7AD] bg-[#FCFBF8]/90 hover:bg-[#FCFBF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono-label text-[11.5px] font-medium text-[#7B4D06]">
                      &ldquo;{vt.term}&rdquo;
                    </span>
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.08em] text-[#7A766C]">
                      {CATEGORY_MAP[vt.category].label}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#5C5951] leading-snug">
                    {vt.whatNeedsDeciding}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter bar for 12 checks */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter findings by status"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#ECE8DD] border border-[#E0DBD0]"
        >
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'confirmed', label: `Confirmed (${counts.confirmed})` },
              { id: 'unclear', label: `Unclear (${counts.unclear})` },
              { id: 'missing', label: `Missing (${counts.missing})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                filter === tab.id
                  ? 'bg-[#FCFBF8] text-[#1D1C19] shadow-sm'
                  : 'text-[#5C5951] hover:text-[#1D1C19]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {deletedFindings.length > 0 && (
          <span className="text-[12px] text-[#6E6A60]">
            {deletedFindings.length} finding{deletedFindings.length > 1 ? 's' : ''} removed
          </span>
        )}
      </div>

      {/* 12 Findings cards */}
      <div className="space-y-3.5">
        {visibleFindings.map((finding) => {
          const meta = CATEGORY_MAP[finding.category];

          if (finding.isDeleted) {
            return (
              <div
                key={finding.id}
                className="rounded-xl border border-dashed border-[#D3CDC0] bg-[#F8F6F0] px-4 py-3 flex items-center justify-between gap-3"
              >
                <span className="text-[13px] text-[#6E6A60]">
                  <strong className="font-medium text-[#1D1C19]">{meta.label}</strong> finding
                  removed.
                </span>
                <button
                  type="button"
                  onClick={() => onRestoreFinding(finding.category)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#9E3F20] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Undo
                </button>
              </div>
            );
          }

          return (
            <article
              key={finding.id}
              className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 space-y-3"
            >
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-serif-display text-[1.08rem] font-semibold text-[#1D1C19]">
                    {meta.label}
                  </h3>
                  <StatusBadge label={finding.label} compact />
                  {finding.provenance === 'client_reply' && (
                    <StatusBadge label="client_reply" compact />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteFinding(finding.category)}
                  aria-label={`Delete ${meta.label} finding`}
                  title="Remove wrong finding"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] text-[#7A766C] hover:text-[#9E2F1E] hover:bg-[#FCEAE6]/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>

              {/* Summary */}
              <p className="text-[14px] text-[#2A2824] leading-relaxed">{finding.summary}</p>

              {/* Unclear reason */}
              {finding.label === 'unclear' && finding.unclearReason && (
                <p className="text-[12.5px] text-[#895608] bg-[#FDF2D9]/60 border border-[#EED296]/70 rounded-lg px-3 py-2">
                  <strong>Needs deciding:</strong> {finding.unclearReason}
                </p>
              )}

              {/* Negations / Exclusions */}
              {finding.excludedNotes.length > 0 && (
                <div className="flex items-start gap-2 text-[12.5px] text-[#5C5951] bg-[#F4F1EA] border border-[#E0DBD0] rounded-lg px-3 py-2">
                  <Ban className="w-3.5 h-3.5 text-[#7A766C] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    <strong>Excluded by client (not added as feature):</strong>{' '}
                    {finding.excludedNotes.join(', ')}
                  </span>
                </div>
              )}

              {/* Client reply (kept strictly separate from original quotes) */}
              {finding.clientReply && (
                <div className="rounded-xl border border-[#C1D5F4] bg-[#E8F0FC]/60 p-3 space-y-1">
                  <span className="font-mono-label text-[10px] tracking-[0.1em] uppercase text-[#214B8C] block">
                    From client reply (kept separate from original request)
                  </span>
                  <p className="text-[13.5px] text-[#173566] font-medium">{finding.clientReply}</p>
                </div>
              )}

              {/* Original exact quotes with source tracing */}
              {finding.originalQuotes.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-mono-label text-[10px] tracking-[0.1em] uppercase text-[#7A766C] block">
                    Original quote{finding.originalQuotes.length > 1 ? 's' : ''} · Click to trace in
                    request
                  </span>
                  <div className="space-y-1.5">
                    {finding.originalQuotes.map((q) => {
                      const isTracing =
                        activeHighlight?.startIndex === q.startIndex &&
                        activeHighlight?.endIndex === q.endIndex;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() =>
                            onHighlight({
                              startIndex: q.startIndex,
                              endIndex: q.endIndex,
                              tone: 'trace',
                              label: `${meta.label} quote`,
                            })
                          }
                          className={`w-full text-left rounded-lg border px-3 py-2 text-[12.5px] flex items-start justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                            isTracing
                              ? 'border-[#499C72] bg-[#E6F3EB]/70 text-[#14472F]'
                              : 'border-[#E2DDD2] bg-[#F8F6F0] hover:bg-[#EFECE3] text-[#423F38]'
                          }`}
                        >
                          <span className="italic">&ldquo;{q.quote}&rdquo;</span>
                          <Crosshair className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#7A766C]" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Label override controls */}
              <div className="pt-2 border-t border-[#ECE7DC] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11.5px] text-[#7A766C]">Correct label if needed:</span>
                <div
                  role="group"
                  aria-label={`Change label for ${meta.label}`}
                  className="inline-flex items-center gap-1 bg-[#F4F1EA] p-0.5 rounded-full border border-[#E0DBD0]"
                >
                  {(['confirmed', 'unclear', 'missing'] as FindingLabel[]).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => onOverrideLabel(finding.category, lbl)}
                      aria-pressed={finding.label === lbl}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium capitalize transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                        finding.label === lbl
                          ? 'bg-[#1D1C19] text-[#FCFBF8]'
                          : 'text-[#5C5951] hover:text-[#1D1C19]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
