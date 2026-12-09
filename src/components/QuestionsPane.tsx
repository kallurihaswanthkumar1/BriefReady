import React, { useState } from 'react';
import { Check, Copy, MessageSquarePlus, ArrowRight } from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { formatQuestionsForCopy } from '../engine/extractor';
import { CategoryId, ClientQuestion } from '../types/brief';
import { StatusBadge } from './StatusBadge';

interface QuestionsPaneProps {
  questions: ClientQuestion[];
  onEditQuestionText: (id: string, text: string) => void;
  onApplyClientReply: (category: CategoryId, answer: string) => void;
  onViewBrief: () => void;
}

export const QuestionsPane: React.FC<QuestionsPaneProps> = ({
  questions,
  onEditQuestionText,
  onApplyClientReply,
  onViewBrief,
}) => {
  const [copied, setCopied] = useState(false);
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});

  const openCount = questions.filter((q) => !q.resolved).length;

  const handleCopyQuestions = async () => {
    const formatted = formatQuestionsForCopy(questions);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement('textarea');
      el.value = formatted;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const groupBadgeLabel: Record<ClientQuestion['priorityGroup'], string> = {
    scope: 'SCOPE PRIORITY',
    deadline: 'DEADLINE PRIORITY',
    content: 'CONTENT PRIORITY',
    other: 'FOLLOW-UP',
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 sm:p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono-label text-[10.5px] tracking-[0.14em] uppercase text-[#7A766C] mb-1">
              UP TO 7 CLIENT QUESTIONS · ORDERED BY PRIORITY
            </p>
            <h2 className="font-serif-display text-[1.25rem] font-semibold text-[#1D1C19]">
              {openCount > 0
                ? `${openCount} open question${openCount > 1 ? 's' : ''} to send`
                : 'All questions answered'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyQuestions}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#1D1C19] hover:bg-[#33312C] text-[#FCFBF8] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#8CE0B0]" aria-hidden="true" />
                <span>Questions copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy questions</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[12.5px] text-[#6E6A60]">
          Ordered strictly: Scope first, then Deadline, then Content, then remaining details. When
          the client replies, paste their answer below to confirm the brief automatically while
          keeping original quotes separate.
        </p>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-2xl border border-[#BDDCCB] bg-[#E6F3EB]/60 p-6 text-center space-y-3">
          <p className="font-serif-display text-[1.1rem] font-semibold text-[#1C6443]">
            Nothing missing or unclear
          </p>
          <p className="text-[13.5px] text-[#1C6443]">
            Every checked category in this request is confirmed. Review and copy the brief whenever
            you&apos;re ready.
          </p>
          <button
            type="button"
            onClick={onViewBrief}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C6443] text-white text-[13px] font-medium hover:bg-[#165136] transition-colors"
          >
            <span>Open editable brief</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => {
            const meta = CATEGORY_MAP[q.category];
            const draft = draftReplies[q.category] ?? q.clientAnswer ?? '';

            return (
              <article
                key={q.id}
                className={`rounded-2xl border p-5 space-y-3.5 ${
                  q.resolved
                    ? 'border-[#C1D5F4] bg-[#F5F8FD]'
                    : 'border-[#E4DFD4] bg-[#FCFBF8]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-label text-[11px] font-medium tabular-nums text-[#7A766C]">
                      0{q.priorityRank}
                    </span>
                    <span className="font-serif-display text-[1.05rem] font-semibold text-[#1D1C19]">
                      {meta.label}
                    </span>
                    <span className="font-mono-label text-[10px] tracking-[0.08em] uppercase px-2 py-0.5 rounded-full bg-[#F2EFE8] text-[#5C5951] border border-[#E0DBD0]">
                      {groupBadgeLabel[q.priorityGroup]}
                    </span>
                  </div>

                  {q.resolved && <StatusBadge label="client_reply" compact />}
                </div>

                <div>
                  <label
                    htmlFor={`question-text-${q.id}`}
                    className="font-mono-label text-[10px] tracking-[0.1em] uppercase text-[#7A766C] block mb-1"
                  >
                    Question to client (editable)
                  </label>
                  <textarea
                    id={`question-text-${q.id}`}
                    rows={2}
                    value={q.question}
                    onChange={(e) => onEditQuestionText(q.id, e.target.value)}
                    className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40 resize-y"
                  />
                  <p className="text-[12px] text-[#6E6A60] mt-1">{q.reason}</p>
                </div>

                {/* Client reply loop */}
                <div className="pt-2 border-t border-[#E6E1D6] space-y-2">
                  <label
                    htmlFor={`reply-${q.id}`}
                    className="flex items-center gap-1.5 text-[12px] font-medium text-[#214B8C]"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Client reply loop — paste their answer to confirm this item</span>
                  </label>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id={`reply-${q.id}`}
                      type="text"
                      value={draft}
                      onChange={(e) =>
                        setDraftReplies((prev) => ({
                          ...prev,
                          [q.category]: e.target.value,
                        }))
                      }
                      placeholder="e.g., Launch on 22 May 2026; 5 pages: Home, Services, About, Pricing, Contact"
                      className="flex-1 rounded-xl border border-[#CBD7EB] bg-white px-3.5 py-2 text-[13px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#214B8C]/40"
                    />
                    <button
                      type="button"
                      disabled={!draft.trim()}
                      onClick={() => onApplyClientReply(q.category, draft)}
                      className={`px-4 py-2 rounded-full text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#214B8C] ${
                        draft.trim()
                          ? 'bg-[#214B8C] hover:bg-[#193A6E] text-white cursor-pointer'
                          : 'bg-[#DFE5F0] text-[#7A8AA6] cursor-not-allowed'
                      }`}
                    >
                      {q.resolved ? 'Update confirmed reply' : 'Confirm from reply'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
