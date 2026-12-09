import React from 'react';
import { Lock } from 'lucide-react';
import { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#E4DFD4] bg-[#F6F4ED] mt-16 no-print">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#6E6A60]">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#7A766C] shrink-0" aria-hidden="true" />
          <span>Everything stays in this browser. Nothing is uploaded, sent or logged.</span>
        </div>

        <div className="flex items-center gap-5 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate('readme')}
            className="underline underline-offset-4 hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded"
          >
            README
          </button>
          <button
            type="button"
            onClick={() => onNavigate('test-form')}
            className="underline underline-offset-4 hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] rounded"
          >
            Test form
          </button>
          <span className="font-mono-label text-[11px] tracking-[0.12em] uppercase text-[#8A857A] whitespace-nowrap shrink-0">
            NO AI · NO ACCOUNT
          </span>
        </div>
      </div>
    </footer>
  );
};
