import React, { useEffect, useRef } from 'react';
import { Crosshair, X } from 'lucide-react';

export interface HighlightRange {
  startIndex: number;
  endIndex: number;
  tone: 'trace' | 'contradiction' | 'vague';
  label?: string;
}

interface SourcePaneProps {
  text: string;
  activeHighlight: HighlightRange | null;
  onClearHighlight: () => void;
}

export const SourcePane: React.FC<SourcePaneProps> = ({
  text,
  activeHighlight,
  onClearHighlight,
}) => {
  const markRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeHighlight && markRef.current) {
      markRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeHighlight]);

  const renderHighlightedText = () => {
    if (!activeHighlight) {
      return <span>{text}</span>;
    }

    const start = Math.max(0, Math.min(activeHighlight.startIndex, text.length));
    const end = Math.max(start, Math.min(activeHighlight.endIndex, text.length));

    if (start === end) {
      return <span>{text}</span>;
    }

    const before = text.slice(0, start);
    const match = text.slice(start, end);
    const after = text.slice(end);

    const toneClass =
      activeHighlight.tone === 'contradiction'
        ? 'bg-[#FADAD3] text-[#6B190D] ring-2 ring-[#D46A57]/60'
        : activeHighlight.tone === 'vague'
        ? 'bg-[#FCE8B8] text-[#633C03] ring-2 ring-[#D39E36]/60'
        : 'bg-[#D7EEDF] text-[#14472F] ring-2 ring-[#499C72]/60';

    return (
      <>
        <span>{before}</span>
        <mark
          ref={markRef}
          className={`rounded px-1 py-0.5 font-medium transition-colors ${toneClass}`}
        >
          {match}
        </mark>
        <span>{after}</span>
      </>
    );
  };

  return (
    <aside
      aria-label="Original pasted request"
      className="bg-[#FCFBF8] border border-[#E4DFD4] rounded-2xl p-5 sm:p-6 lg:sticky lg:top-20"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <div>
          <p className="font-mono-label text-[10.5px] tracking-[0.14em] uppercase text-[#7A766C]">
            ORIGINAL REQUEST
          </p>
          <h2 className="font-serif-display text-[1.15rem] font-semibold text-[#1D1C19]">
            Source text
          </h2>
        </div>
        {activeHighlight && (
          <button
            type="button"
            onClick={onClearHighlight}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#DDD7CA] bg-[#F8F6F0] hover:bg-[#EFECE3] text-[11.5px] font-medium text-[#5C5951] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            Clear highlight
          </button>
        )}
      </div>

      <p className="text-[12.5px] text-[#6E6A60] mb-3 flex items-center gap-1.5">
        <Crosshair className="w-3.5 h-3.5 text-[#8A857A] shrink-0" aria-hidden="true" />
        <span>
          {activeHighlight?.label
            ? `Tracing: ${activeHighlight.label}`
            : 'Click any finding, quote, or vague term to highlight its exact phrase here.'}
        </span>
      </p>

      <div className="rounded-xl bg-[#F8F6F0] border border-[#E2DDD2] p-4 max-h-[62vh] overflow-y-auto text-[13.5px] leading-[1.7] text-[#2A2824] whitespace-pre-wrap break-words">
        {renderHighlightedText()}
      </div>
    </aside>
  );
};
