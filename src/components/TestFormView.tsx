import React, { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';

interface TestFormData {
  date: string;
  facilitator: string;
  participantCode: string;
  deviceBrowser: string;
  priorExperience: string;
  task1Notes: string;
  task2Notes: string;
  task3Notes: string;
  hesitationNotes: string;
  trustBriefNotes: string;
  worstSeverity: string;
  quoteWorthKeeping: string;
  nextSessionChange: string;
}

const getInitialFormData = (): TestFormData => ({
  date: new Date().toISOString().slice(0, 10),
  facilitator: '',
  participantCode: '',
  deviceBrowser: '',
  priorExperience: '',
  task1Notes: '',
  task2Notes: '',
  task3Notes: '',
  hesitationNotes: '',
  trustBriefNotes: '',
  worstSeverity: '',
  quoteWorthKeeping: '',
  nextSessionChange: '',
});

export const TestFormView: React.FC = () => {
  const [form, setForm] = useState<TestFormData>(getInitialFormData);
  const [copied, setCopied] = useState(false);

  const updateField = (key: keyof TestFormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleClear = () => {
    setForm(getInitialFormData());
  };

  const handleCopyNotes = async () => {
    const lines = [
      '# BriefReady — User Testing Session Notes',
      '',
      '## Session',
      `- Date: ${form.date || '[blank]'}`,
      `- Facilitator: ${form.facilitator || '[blank]'}`,
      `- Participant code: ${form.participantCode || '[blank]'}`,
      `- Device / browser: ${form.deviceBrowser || '[blank]'}`,
      `- Prior experience: ${form.priorExperience || '[blank]'}`,
      '',
      '## Tasks',
      `1. Paste the vague sample and tell me what you think the brief is missing:\n${form.task1Notes || '[no notes]'}`,
      '',
      `2. Find the phrase that made the deadline "Unclear", starting from the finding:\n${form.task2Notes || '[no notes]'}`,
      '',
      `3. Correct one label you disagree with, then copy the brief:\n${form.task3Notes || '[no notes]'}`,
      '',
      '## Debrief',
      `- Where did you hesitate, and what did you expect there?\n${form.hesitationNotes || '[no notes]'}`,
      `- Would you trust this brief enough to send it to a client? Why?\n${form.trustBriefNotes || '[no notes]'}`,
      `- Severity of the worst problem: ${form.worstSeverity || '[not selected]'}`,
      `- One quote worth keeping: ${form.quoteWorthKeeping || '[blank]'}`,
      `- What to change before the next session:\n${form.nextSessionChange || '[no notes]'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement('textarea');
      el.value = lines;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <main className="max-w-[780px] mx-auto px-4 sm:px-6 pt-10 pb-12 space-y-6">
      {/* Header */}
      <section className="space-y-3">
        <p className="font-mono-label text-[11px] tracking-[0.16em] uppercase text-[#7A766C]">
          RESEARCH
        </p>
        <h1 className="font-serif-display text-[2.2rem] sm:text-[2.6rem] leading-tight text-[#1D1C19]">
          User testing form
        </h1>
        <p className="text-[14.5px] leading-relaxed text-[#5C5951] max-w-[60ch]">
          One session per page. Read the tasks aloud, stay quiet, and write down what happens
          rather than what you hoped would happen.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DDD7CA] bg-[#FCFBF8] hover:bg-[#EFECE3] text-[13px] font-medium text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleCopyNotes}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1D1C19] hover:bg-[#33312C] text-[#FCFBF8] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#8CE0B0]" aria-hidden="true" />
                <span>Notes copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy notes</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Card 1: Session */}
      <section className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 sm:p-7 space-y-4">
        <h2 className="font-serif-display text-[1.2rem] font-semibold text-[#1D1C19]">
          Session
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ut-date" className="block text-[12px] font-medium text-[#5C5951] mb-1.5">
              Date
            </label>
            <input
              id="ut-date"
              type="text"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              placeholder="2026-01-14"
              className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
            />
          </div>

          <div>
            <label
              htmlFor="ut-facilitator"
              className="block text-[12px] font-medium text-[#5C5951] mb-1.5"
            >
              Facilitator
            </label>
            <input
              id="ut-facilitator"
              type="text"
              value={form.facilitator}
              onChange={(e) => updateField('facilitator', e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
            />
          </div>

          <div>
            <label htmlFor="ut-code" className="block text-[12px] font-medium text-[#5C5951] mb-1.5">
              Participant code
            </label>
            <input
              id="ut-code"
              type="text"
              value={form.participantCode}
              onChange={(e) => updateField('participantCode', e.target.value)}
              placeholder="P1 (never a real name)"
              className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
            />
          </div>

          <div>
            <label
              htmlFor="ut-device"
              className="block text-[12px] font-medium text-[#5C5951] mb-1.5"
            >
              Device / browser
            </label>
            <input
              id="ut-device"
              type="text"
              value={form.deviceBrowser}
              onChange={(e) => updateField('deviceBrowser', e.target.value)}
              placeholder="iPhone 13, Safari"
              className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ut-experience"
            className="block text-[12px] font-medium text-[#5C5951] mb-1.5"
          >
            Prior experience with briefs or client work
          </label>
          <input
            id="ut-experience"
            type="text"
            value={form.priorExperience}
            onChange={(e) => updateField('priorExperience', e.target.value)}
            placeholder="“Freelance designer, 4 years”"
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>
      </section>

      {/* Card 2: Tasks */}
      <section className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 sm:p-7 space-y-5">
        <div>
          <h2 className="font-serif-display text-[1.2rem] font-semibold text-[#1D1C19]">
            Tasks
          </h2>
          <p className="text-[12.5px] text-[#6E6A60] mt-0.5">
            Write what happened, not what you expected.
          </p>
        </div>

        <div>
          <label
            htmlFor="ut-task1"
            className="block text-[13.5px] font-semibold text-[#1D1C19] mb-1.5"
          >
            1. Paste the vague sample and tell me what you think the brief is missing.
          </label>
          <textarea
            id="ut-task1"
            rows={2}
            value={form.task1Notes}
            onChange={(e) => updateField('task1Notes', e.target.value)}
            placeholder="Completed / struggled / abandoned — and what they did"
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>

        <div>
          <label
            htmlFor="ut-task2"
            className="block text-[13.5px] font-semibold text-[#1D1C19] mb-1.5"
          >
            2. Find the phrase that made the deadline &ldquo;Unclear&rdquo;, starting from the
            finding.
          </label>
          <textarea
            id="ut-task2"
            rows={2}
            value={form.task2Notes}
            onChange={(e) => updateField('task2Notes', e.target.value)}
            placeholder="Completed / struggled / abandoned — and what they did"
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>

        <div>
          <label
            htmlFor="ut-task3"
            className="block text-[13.5px] font-semibold text-[#1D1C19] mb-1.5"
          >
            3. Correct one label you disagree with, then copy the brief.
          </label>
          <textarea
            id="ut-task3"
            rows={2}
            value={form.task3Notes}
            onChange={(e) => updateField('task3Notes', e.target.value)}
            placeholder="Completed / struggled / abandoned — and what they did"
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>
      </section>

      {/* Card 3: Debrief */}
      <section className="rounded-2xl border border-[#E4DFD4] bg-[#FCFBF8] p-5 sm:p-7 space-y-4">
        <h2 className="font-serif-display text-[1.2rem] font-semibold text-[#1D1C19]">
          Debrief
        </h2>

        <div>
          <label
            htmlFor="ut-hesitate"
            className="block text-[12.5px] font-medium text-[#5C5951] mb-1.5"
          >
            Where did you hesitate, and what did you expect there?
          </label>
          <textarea
            id="ut-hesitate"
            rows={2}
            value={form.hesitationNotes}
            onChange={(e) => updateField('hesitationNotes', e.target.value)}
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>

        <div>
          <label
            htmlFor="ut-trust"
            className="block text-[12.5px] font-medium text-[#5C5951] mb-1.5"
          >
            Would you trust this brief enough to send it to a client? Why?
          </label>
          <textarea
            id="ut-trust"
            rows={2}
            value={form.trustBriefNotes}
            onChange={(e) => updateField('trustBriefNotes', e.target.value)}
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ut-severity"
              className="block text-[12.5px] font-medium text-[#5C5951] mb-1.5"
            >
              Severity of the worst problem
            </label>
            <select
              id="ut-severity"
              value={form.worstSeverity}
              onChange={(e) => updateField('worstSeverity', e.target.value)}
              className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
            >
              <option value="">Choose...</option>
              <option value="Blocker (cannot complete task)">Blocker (cannot complete task)</option>
              <option value="Major (slowed down or confused)">Major (slowed down or confused)</option>
              <option value="Minor (small friction)">Minor (small friction)</option>
              <option value="None observed">None observed</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ut-quote"
              className="block text-[12.5px] font-medium text-[#5C5951] mb-1.5"
            >
              One quote worth keeping
            </label>
            <input
              id="ut-quote"
              type="text"
              value={form.quoteWorthKeeping}
              onChange={(e) => updateField('quoteWorthKeeping', e.target.value)}
              placeholder="Their exact words"
              className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2 text-[13.5px] text-[#1D1C19] placeholder:text-[#9A958A] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ut-change"
            className="block text-[12.5px] font-medium text-[#5C5951] mb-1.5"
          >
            What to change before the next session
          </label>
          <textarea
            id="ut-change"
            rows={2}
            value={form.nextSessionChange}
            onChange={(e) => updateField('nextSessionChange', e.target.value)}
            className="w-full rounded-xl border border-[#DDD7CA] bg-[#F8F6F0] px-3.5 py-2.5 text-[13.5px] text-[#1D1C19] focus:outline-none focus:ring-2 focus:ring-[#9E3F20]/40"
          />
        </div>

        <div className="pt-2 no-print">
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-full border border-[#DDD7CA] bg-[#FCFBF8] hover:bg-[#EFECE3] text-[12.5px] font-medium text-[#5C5951] hover:text-[#1D1C19] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3F20]"
          >
            Clear for next participant
          </button>
        </div>
      </section>

      <p className="text-[12px] text-[#7A766C] px-1">
        Nothing on this page is saved or sent. Copy the notes into your own research file before
        closing the tab.
      </p>
    </main>
  );
};
