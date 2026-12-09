import React from 'react';
import { ArrowRight, Lock, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { CATEGORIES } from '../engine/categories';
import { MAX_INPUT_CHARS } from '../engine/extractor';
import { SAMPLE_REQUESTS, SampleRequest } from '../data/samples';
import { InputWarning } from '../types/brief';
import { StatusBadge } from './StatusBadge';

interface PasteScreenProps {
  rawText: string;
  warnings: InputWarning[];
  onChangeText: (value: string) => void;
  onSelectSample: (sample: SampleRequest) => void;
  onAnalyze: () => void;
  onClearAll: () => void;
}

export const PasteScreen: React.FC<PasteScreenProps> = ({
  rawText,
  warnings,
  onChangeText,
  onSelectSample,
  onAnalyze,
  onClearAll,
}) => {
  const charCount = rawText.length;
  const hasText = rawText.trim().length > 0;
  const blockingWarnings = warnings.filter((w) => !w.canProceed);

  return (
    <main className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8">
      {/* Hero section */}
      <section className="max-w-[760px] mb-10">
        <p className="font-mono-label text-[11px] tracking-[0.16em] uppercase text-[#7A766C] mb-3">
          CLIENT INTAKE, WITHOUT THE GUESSWORK
        </p>
        <h1 className="font-serif-display text-[2.25rem] sm:text-[3.1rem] leading-[1.08] tracking-[-0.02em] text-[#1D1C19] mb-4 [text-wrap:balance]">
          Turn one pasted request into a brief that{' '}
          <em className="italic text-[#9E3F20] font-normal">admits what it doesn&apos;t know</em>.
        </h1>
        <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#5C5951] max-w-[66ch]">
          BriefReady reads a project request in your browser and separates what the client actually
          said, what is vague, and what nobody mentioned. Confirmed items become the brief.
          Everything else stays &ldquo;To be confirmed&rdquo;.
        </p>
      </section>

      {/* Main two-column grid matching screenshot */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-6 items-start">
        {/* Left: Paste card */}
        <div className="bg-[#FCFBF8] border border-[#E4DFD4] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(29,28,25,0.03)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <label
              htmlFor="request-input"
              className="font-serif-display text-[1.15rem] font-semibold text-[#1D1C19]"
            >
              Paste the project request
            </label>
            <span
              className={`font-mono-label text-[12px] tabular-nums ${
                charCount > MAX_INPUT_CHARS ? 'text-[#9E2F1E] font-medium' : 'text-[#7A766C]'
              }`}
            >
              {charCount.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()} characters
            </span>
          </div>
          <p className="text-[13px] text-[#6E6A60] mb-4">
            The email, the chat message, the notes — paste it as it arrived.
          </p>

          <textarea
            id="request-input"
            value={rawText}
            onChange={(e) => onChangeText(e.target.value)}
            rows={10}
            placeholder="Hi — we need a website for our studio. We'd like something clean, maybe five pages, live by March..."
            className="w-full rounded-xl bg-[#F8F6F0] border border-[#DDD7CA] px-4 py-3.5 text-[14px] leading-relaxed text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40 focus:border-[#9E3F20] resize-y min-h-[230px]"
          />

          {/* Sample buttons + Clear all */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-label text-[11px] tracking-[0.12em] uppercase text-[#7A766C] mr-1">
                TRY A SAMPLE
              </span>
              {SAMPLE_REQUESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  title={sample.caption}
                  className="px-3.5 py-1.5 rounded-full border border-[#DDD7CA] bg-[#F8F6F0] hover:bg-[#EFECE3] hover:border-[#C9C2B3] text-[13px] font-medium text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {hasText && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E4DFD4] bg-white hover:bg-[#F6F4ED] text-[12px] font-medium text-[#5C5951] hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear all
              </button>
            )}
          </div>

          {/* Validation warnings (empty, too short, non-website, non-English, too long) */}
          {blockingWarnings.length > 0 && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#F0C1B7] bg-[#FCEAE6] p-4 flex items-start gap-3"
            >
              <AlertCircle className="w-4 h-4 text-[#9E2F1E] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[13px] font-semibold text-[#7A2013]">
                  {blockingWarnings[0].title}
                </p>
                <p className="text-[13px] text-[#8F2C1E] mt-0.5 leading-relaxed">
                  {blockingWarnings[0].message}
                </p>
              </div>
            </div>
          )}

          <hr className="border-[#E8E3D9] my-5" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[12px] text-[#6E6A60]">
              <Lock className="w-3.5 h-3.5 text-[#7A766C] shrink-0" aria-hidden="true" />
              <span>Nothing you paste leaves this device.</span>
            </div>

            <button
              type="button"
              onClick={onAnalyze}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-[14px] font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF8] ${
                hasText
                  ? 'bg-[#1D1C19] text-[#FCFBF8] hover:bg-[#33312C] shadow-sm cursor-pointer'
                  : 'bg-[#A6A39B] text-[#FCFBF8] hover:bg-[#939088] cursor-pointer'
              }`}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Analyze the request</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Reference cards matching screenshot */}
        <div className="space-y-5">
          {/* Card 1: Three labels */}
          <div className="bg-[#FCFBF8] border border-[#E4DFD4] rounded-2xl p-5 sm:p-6">
            <h2 className="font-serif-display text-[1.1rem] font-semibold text-[#1D1C19] mb-4">
              Three labels, never a guess
            </h2>

            <div className="space-y-4">
              <div>
                <StatusBadge label="confirmed" compact />
                <p className="text-[14px] font-medium text-[#1D1C19] mt-2">
                  Launch date: 14 March.
                </p>
                <p className="text-[12.5px] text-[#6E6A60] mt-0.5">
                  Clearly stated — kept with the exact sentence.
                </p>
              </div>

              <div>
                <StatusBadge label="unclear" compact />
                <p className="text-[14px] font-medium text-[#1D1C19] mt-2">
                  &ldquo;Something modern and clean.&rdquo;
                </p>
                <p className="text-[12.5px] text-[#6E6A60] mt-0.5">
                  Flagged, with what needs deciding.
                </p>
              </div>

              <div>
                <StatusBadge label="missing" compact />
                <p className="text-[14px] font-medium text-[#1D1C19] mt-2">
                  Budget — not mentioned anywhere.
                </p>
                <p className="text-[12.5px] text-[#6E6A60] mt-0.5">
                  Marked missing, never invented.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Twelve checks */}
          <div className="bg-[#FCFBF8] border border-[#E4DFD4] rounded-2xl p-5 sm:p-6">
            <h2 className="font-serif-display text-[1.1rem] font-semibold text-[#1D1C19] mb-1.5">
              Twelve checks, every time
            </h2>
            <p className="text-[12.5px] text-[#6E6A60] leading-relaxed mb-4">
              Each one comes back Confirmed, Unclear or Missing — with the quote when there is one.
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <span
                  key={cat.id}
                  title={cat.description}
                  className="font-mono-label text-[10.5px] tracking-[0.06em] uppercase px-2.5 py-1 rounded-full border border-[#E2DDD2] bg-[#F8F6F0] text-[#5C5951]"
                >
                  {cat.shortLabel}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 3 steps matching screenshot */}
      <section className="mt-12 pt-8 border-t border-[#E4DFD4] grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        <div>
          <p className="font-mono-label text-[11px] text-[#8A857A] tabular-nums mb-1.5">01</p>
          <h3 className="font-serif-display text-[1.05rem] font-semibold text-[#1D1C19] mb-1">
            Paste
          </h3>
          <p className="text-[13px] text-[#5C5951] leading-relaxed">
            The request as it arrived — chat, email, notes.
          </p>
        </div>

        <div>
          <p className="font-mono-label text-[11px] text-[#8A857A] tabular-nums mb-1.5">02</p>
          <h3 className="font-serif-display text-[1.05rem] font-semibold text-[#1D1C19] mb-1">
            Review
          </h3>
          <p className="text-[13px] text-[#5C5951] leading-relaxed">
            Findings beside the original. Click any finding to see its phrase.
          </p>
        </div>

        <div>
          <p className="font-mono-label text-[11px] text-[#8A857A] tabular-nums mb-1.5">03</p>
          <h3 className="font-serif-display text-[1.05rem] font-semibold text-[#1D1C19] mb-1">
            Send
          </h3>
          <p className="text-[13px] text-[#5C5951] leading-relaxed">
            Copy the brief and the questions, edits included.
          </p>
        </div>
      </section>
    </main>
  );
};
