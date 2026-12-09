import React, { useState } from 'react';
import { Check, Copy, Plus, Trash2, Ban } from 'lucide-react';
import { formatBriefForCopy } from '../engine/extractor';
import { CategoryId, EditableBrief } from '../types/brief';
import { StatusBadge } from './StatusBadge';

interface BriefPaneProps {
  brief: EditableBrief;
  onUpdateTitle: (title: string) => void;
  onUpdateSection: (category: CategoryId, value: string) => void;
  onToggleChecklistItem: (id: string) => void;
  onUpdateChecklistText: (id: string, text: string) => void;
  onAddChecklistItem: (text: string) => void;
  onDeleteChecklistItem: (id: string) => void;
  onUpdateNotes: (notes: string) => void;
}

export const BriefPane: React.FC<BriefPaneProps> = ({
  brief,
  onUpdateTitle,
  onUpdateSection,
  onToggleChecklistItem,
  onUpdateChecklistText,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onUpdateNotes,
}) => {
  const [copied, setCopied] = useState(false);
  const [newItemText, setNewItemText] = useState('');

  const handleCopyBrief = async () => {
    const formatted = formatBriefForCopy(brief);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback textarea copy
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

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    onAddChecklistItem(trimmed);
    setNewItemText('');
  };

  const confirmedCount = brief.sections.filter((s) => s.isConfirmed).length;

  return (
    <div className="space-y-6">
      {/* Top action card */}
      <div className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <label
              htmlFor="brief-title"
              className="font-mono-label text-[10.5px] tracking-[0.14em] uppercase text-[#7A766C] block mb-1"
            >
              EDITABLE BRIEF · {confirmedCount} / {brief.sections.length} CONFIRMED
            </label>
            <input
              id="brief-title"
              type="text"
              value={brief.projectTitle}
              onChange={(e) => onUpdateTitle(e.target.value)}
              className="w-full font-serif-display text-[1.35rem] font-semibold text-[#1D1C19] bg-transparent border-b border-transparent hover:border-[#D3CDC0] focus:border-[#9E3F20] focus:outline-none py-0.5 transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#1D1C19] hover:bg-[#33312C] text-[#FCFBF8] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#8CE0B0]" aria-hidden="true" />
                <span>Brief copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy brief</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[12.5px] text-[#6E6A60]">
          Only Confirmed items populate this brief. Everything Unclear or Missing stays
          &ldquo;To be confirmed&rdquo;. Any edits you make below are included when you copy.
        </p>
      </div>

      {/* 12 Brief sections */}
      <div className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] divide-y divide-[#ECE7DC]">
        {brief.sections.map((section) => (
          <div key={section.category} className="p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`brief-field-${section.category}`}
                className="text-[13px] font-semibold text-[#1D1C19]"
              >
                {section.title}
              </label>
              <div className="flex items-center gap-2">
                {section.isConfirmed ? (
                  section.provenance === 'client_reply' ? (
                    <StatusBadge label="client_reply" compact />
                  ) : (
                    <StatusBadge label="confirmed" compact />
                  )
                ) : (
                  <span className="font-mono-label text-[10.5px] tracking-[0.06em] uppercase text-[#8A857A]">
                    UNCONFIRMED
                  </span>
                )}
              </div>
            </div>

            <textarea
              id={`brief-field-${section.category}`}
              rows={section.value.length > 90 ? 2 : 1}
              value={section.value}
              onChange={(e) => onUpdateSection(section.category, e.target.value)}
              className={`w-full rounded-xl border px-3.5 py-2 text-[13.5px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40 focus:border-[#9E3F20] resize-y ${
                section.isConfirmed
                  ? 'bg-[#F8F6F0] border-[#DDD7CA] text-[#1D1C19]'
                  : 'bg-[#F4F1EA] border-[#E4DFD4] text-[#7A766C] italic'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Deliverables checklist (Confirmed items only) */}
      <section className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-serif-display text-[1.1rem] font-semibold text-[#1D1C19]">
            Deliverables checklist (Confirmed only)
          </h3>
          <p className="text-[12.5px] text-[#6E6A60] mt-0.5">
            Only confirmed deliverables appear here. Unconfirmed scope stays out of the checklist.
          </p>
        </div>

        {brief.deliverablesChecklist.length === 0 ? (
          <p className="text-[13.5px] italic text-[#7A766C] bg-[#F4F1EA] border border-[#E4DFD4] rounded-xl px-4 py-3">
            To be confirmed — no scope deliverables are confirmed yet.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {brief.deliverablesChecklist.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-[#E2DDD2] bg-[#F8F6F0] p-3"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => onToggleChecklistItem(item.id)}
                  aria-label={`Mark "${item.text}" complete`}
                  className="mt-1 h-4 w-4 rounded border-[#C8C1B2] text-[#1D1C19] focus:ring-[#9E3F20]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => onUpdateChecklistText(item.id, e.target.value)}
                    className={`w-full bg-transparent text-[13.5px] focus:outline-none focus:underline ${
                      item.checked ? 'line-through text-[#7A766C]' : 'text-[#1D1C19]'
                    }`}
                  />
                  {item.provenance === 'client_reply' && (
                    <StatusBadge label="client_reply" compact />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteChecklistItem(item.id)}
                  aria-label="Remove deliverable item"
                  className="text-[#8A857A] hover:text-[#9E2F1E] p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAddChecklist} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add confirmed deliverable item..."
            className="flex-1 rounded-full border border-[#DDD7CA] bg-[#F8F6F0] px-4 py-2 text-[13px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DDD7CA] bg-[#FCFBF8] hover:bg-[#EFECE3] text-[12.5px] font-medium text-[#1D1C19] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add
          </button>
        </form>
      </section>

      {/* Explicit exclusions */}
      {brief.exclusions.length > 0 && (
        <section className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <Ban className="w-4 h-4 text-[#7A766C]" aria-hidden="true" />
            <h3 className="font-serif-display text-[1.05rem] font-semibold text-[#1D1C19]">
              Explicit exclusions (out of scope)
            </h3>
          </div>
          <ul className="list-disc list-inside text-[13.5px] text-[#5C5951] space-y-1">
            {brief.exclusions.map((ex) => (
              <li key={ex}>{ex}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Additional notes */}
      <section className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 space-y-2">
        <label
          htmlFor="brief-additional-notes"
          className="font-serif-display text-[1.05rem] font-semibold text-[#1D1C19] block"
        >
          Additional notes
        </label>
        <textarea
          id="brief-additional-notes"
          rows={3}
          value={brief.additionalNotes}
          onChange={(e) => onUpdateNotes(e.target.value)}
          placeholder="Add meeting context or sign-off notes to include when copying the brief..."
          className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
        />
      </section>
    </div>
  );
};
