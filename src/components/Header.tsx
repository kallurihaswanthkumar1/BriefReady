import React from 'react';

export type AppView = 'paste' | 'review' | 'readme' | 'test-form';

interface HeaderProps {
  currentView: AppView;
  hasAnalysis: boolean;
  onNavigate: (view: AppView) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  hasAnalysis,
  onNavigate,
}) => {
  return (
    <header className="border-b border-[#E4DFD4] bg-[#F6F4ED]/95 backdrop-blur-sm sticky top-0 z-30 no-print">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('paste')}
            className="text-left flex items-baseline gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded px-1 -ml-1 whitespace-nowrap shrink-0"
          >
            <span className="font-serif-display text-lg font-semibold tracking-tight text-[#1D1C19] group-hover:text-[#9E3F20] transition-colors">
              BriefReady
            </span>
            <span className="hidden sm:inline font-mono-label text-[11px] tracking-[0.14em] uppercase text-[#8A857A]">
              REQUEST → BRIEF
            </span>
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-7">
          {hasAnalysis && (
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className={`text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded px-1 py-0.5 ${
                currentView === 'review'
                  ? 'text-[#1D1C19] underline underline-offset-4 decoration-[#9E3F20] decoration-2'
                  : 'text-[#5C5951] hover:text-[#1D1C19]'
              }`}
            >
              Review
            </button>
          )}
          {currentView !== 'paste' && (
            <button
              type="button"
              onClick={() => onNavigate('paste')}
              className="text-[13px] font-medium text-[#5C5951] hover:text-[#1D1C19] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded px-1 py-0.5"
            >
              New request
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('readme')}
            className={`text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded px-1 py-0.5 ${
              currentView === 'readme'
                ? 'text-[#1D1C19] underline underline-offset-4 decoration-[#9E3F20] decoration-2'
                : 'text-[#5C5951] hover:text-[#1D1C19]'
            }`}
          >
            README
          </button>
          <button
            type="button"
            onClick={() => onNavigate('test-form')}
            className={`text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded px-1 py-0.5 ${
              currentView === 'test-form'
                ? 'text-[#1D1C19] underline underline-offset-4 decoration-[#9E3F20] decoration-2'
                : 'text-[#5C5951] hover:text-[#1D1C19]'
            }`}
          >
            Test form
          </button>
        </nav>
      </div>
    </header>
  );
};
