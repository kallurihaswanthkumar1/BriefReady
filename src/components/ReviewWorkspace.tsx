import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, AlertCircle } from 'lucide-react';
import {
  AnalysisResult,
  CategoryId,
  FindingLabel,
} from '../types/brief';
import { BriefPane } from './BriefPane';
import { FindingsPane } from './FindingsPane';
import { QuestionsPane } from './QuestionsPane';
import { HighlightRange, SourcePane } from './SourcePane';

export type ReviewTab = 'findings' | 'brief' | 'questions';

interface ReviewWorkspaceProps {
  result: AnalysisResult;
  onBackToPaste: () => void;
  onClearAll: () => void;
  onOverrideLabel: (category: CategoryId, label: FindingLabel) => void;
  onDeleteFinding: (category: CategoryId) => void;
  onRestoreFinding: (category: CategoryId) => void;
  onApplyClientReply: (category: CategoryId, answer: string) => void;
  onUpdateBriefTitle: (title: string) => void;
  onUpdateBriefSection: (category: CategoryId, value: string) => void;
  onToggleChecklistItem: (id: string) => void;
  onUpdateChecklistText: (id: string, text: string) => void;
  onAddChecklistItem: (text: string) => void;
  onDeleteChecklistItem: (id: string) => void;
  onUpdateBriefNotes: (notes: string) => void;
  onEditQuestionText: (id: string, text: string) => void;
}

export const ReviewWorkspace: React.FC<ReviewWorkspaceProps> = ({
  result,
  onBackToPaste,
  onClearAll,
  onOverrideLabel,
  onDeleteFinding,
  onRestoreFinding,
  onApplyClientReply,
  onUpdateBriefTitle,
  onUpdateBriefSection,
  onToggleChecklistItem,
  onUpdateChecklistText,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onUpdateBriefNotes,
  onEditQuestionText,
}) => {
  const [activeTab, setActiveTab] = useState<ReviewTab>('findings');
  const [activeHighlight, setActiveHighlight] = useState<HighlightRange | null>(null);

  const activeFindings = result.findings.filter((f) => !f.isDeleted);
  const confirmedCount = activeFindings.filter((f) => f.label === 'confirmed').length;
  const unclearCount = activeFindings.filter((f) => f.label === 'unclear').length;
  const missingCount = activeFindings.filter((f) => f.label === 'missing').length;
  const openQuestionsCount = result.questions.filter((q) => !q.resolved).length;

  const nonBlockingWarnings = result.warnings.filter((w) => w.canProceed);

  return (
    <main className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-10 space-y-6">
      {/* Workspace toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E4DFD4]">
        <div className="space-y-1">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onBackToPaste}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C5951] hover:text-[#1D1C19] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Edit request</span>
            </button>
            <span className="text-[#D3CDC0]" aria-hidden="true">
              /
            </span>
            <h1 className="font-serif-display text-[1.45rem] font-semibold text-[#1D1C19]">
              Review &amp; Brief
            </h1>
          </div>

          <p className="text-[12.5px] text-[#6E6A60] tabular-nums">
            <span className="text-[#1C6443] font-medium">{confirmedCount} Confirmed</span>
            {' · '}
            <span className="text-[#895608] font-medium">{unclearCount} Unclear</span>
            {' · '}
            <span className="text-[#5A574E] font-medium">{missingCount} Missing</span>
            {result.contradictions.length > 0 && (
              <>
                {' · '}
                <span className="text-[#9E2F1E] font-medium">
                  {result.contradictions.length} Contradiction
                  {result.contradictions.length > 1 ? 's' : ''}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tab switcher */}
          <div
            role="tablist"
            aria-label="Review sections"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[#ECE8DD] border border-[#E0DBD0]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'findings'}
              onClick={() => setActiveTab('findings')}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                activeTab === 'findings'
                  ? 'bg-[#1D1C19] text-[#FCFBF8]'
                  : 'text-[#5C5951] hover:text-[#1D1C19]'
              }`}
            >
              Findings (12)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'brief'}
              onClick={() => setActiveTab('brief')}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                activeTab === 'brief'
                  ? 'bg-[#1D1C19] text-[#FCFBF8]'
                  : 'text-[#5C5951] hover:text-[#1D1C19]'
              }`}
            >
              Editable brief
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'questions'}
              onClick={() => setActiveTab('questions')}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] ${
                activeTab === 'questions'
                  ? 'bg-[#1D1C19] text-[#FCFBF8]'
                  : 'text-[#5C5951] hover:text-[#1D1C19]'
              }`}
            >
              Questions ({openQuestionsCount})
            </button>
          </div>

          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DDD7CA] bg-[#FCFBF8] hover:bg-[#EFECE3] text-[12.5px] font-medium text-[#5C5951] hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear all</span>
          </button>
        </div>
      </div>

      {/* Non-blocking warnings (e.g. > 20,000 chars trimmed) */}
      {nonBlockingWarnings.map((w) => (
        <div
          key={w.type}
          role="status"
          className="rounded-xl border border-[#EED296] bg-[#FDF2D9] px-4 py-3 flex items-start gap-3 text-[13px] text-[#6E4505]"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <strong>{w.title}:</strong> {w.message}
          </div>
        </div>
      ))}

      {/* Two-column review layout: Original on left, Findings / Brief / Questions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[0.92fr_1.28fr] gap-6 items-start">
        <SourcePane
          text={result.analyzedText}
          activeHighlight={activeHighlight}
          onClearHighlight={() => setActiveHighlight(null)}
        />

        <div>
          {activeTab === 'findings' && (
            <FindingsPane
              findings={result.findings}
              vagueTerms={result.vagueTerms}
              contradictions={result.contradictions}
              activeHighlight={activeHighlight}
              onHighlight={setActiveHighlight}
              onOverrideLabel={onOverrideLabel}
              onDeleteFinding={onDeleteFinding}
              onRestoreFinding={onRestoreFinding}
              onJumpToQuestions={() => setActiveTab('questions')}
            />
          )}

          {activeTab === 'brief' && (
            <BriefPane
              brief={result.brief}
              onUpdateTitle={onUpdateBriefTitle}
              onUpdateSection={onUpdateBriefSection}
              onToggleChecklistItem={onToggleChecklistItem}
              onUpdateChecklistText={onUpdateChecklistText}
              onAddChecklistItem={onAddChecklistItem}
              onDeleteChecklistItem={onDeleteChecklistItem}
              onUpdateNotes={onUpdateBriefNotes}
            />
          )}

          {activeTab === 'questions' && (
            <QuestionsPane
              questions={result.questions}
              onEditQuestionText={onEditQuestionText}
              onApplyClientReply={onApplyClientReply}
              onViewBrief={() => setActiveTab('brief')}
            />
          )}
        </div>
      </div>
    </main>
  );
};
