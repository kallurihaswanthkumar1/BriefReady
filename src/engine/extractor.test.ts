import { describe, expect, it } from 'vitest';
import { SAMPLE_REQUESTS } from '../data/samples';
import { CATEGORY_DISPLAY_ORDER } from './categories';
import {
  analyzeProjectRequest,
  applyClientReplyToResult,
  deleteFindingInResult,
  formatBriefForCopy,
  formatQuestionsForCopy,
  MAX_INPUT_CHARS,
  updateFindingLabelInResult,
} from './extractor';

describe('BriefReady rule-based extraction engine', () => {
  describe('Input validation & edge cases', () => {
    it('handles empty input with clear warning', () => {
      const res = analyzeProjectRequest('   \n  ');
      expect(res.warnings.some((w) => w.type === 'empty' && !w.canProceed)).toBe(true);
      expect(res.questions).toHaveLength(0);
    });

    it('handles very short input without guessing', () => {
      const res = analyzeProjectRequest('Need a website');
      expect(res.warnings.some((w) => w.type === 'too_short' && !w.canProceed)).toBe(true);
      expect(res.brief.sections.every((s) => s.value === 'To be confirmed')).toBe(true);
    });

    it('handles very long input (>20,000 chars) by warning and capping safely', () => {
      const base = SAMPLE_REQUESTS.find((s) => s.id === 'detailed')!.text;
      const huge = base + '\n' + 'extra detail '.repeat(2000);
      expect(huge.length).toBeGreaterThan(MAX_INPUT_CHARS);
      const res = analyzeProjectRequest(huge);
      expect(res.warnings.some((w) => w.type === 'too_long' && w.canProceed)).toBe(true);
      expect(res.analyzedText.length).toBe(MAX_INPUT_CHARS);
    });

    it('detects non-website requests and refuses to invent web scope', () => {
      const res = analyzeProjectRequest(
        'Hi, we need catering for 80 guests at a Saturday wedding reception with vegetarian options and linens.'
      );
      expect(res.warnings.some((w) => w.type === 'non_website' && !w.canProceed)).toBe(true);
    });

    it('detects non-English requests (non-Latin and European languages)', () => {
      const spanish = analyzeProjectRequest(
        'Hola, necesitamos un sitio web para nuestra tienda con cinco páginas y presupuesto de 2000 euros.'
      );
      expect(spanish.warnings.some((w) => w.type === 'non_english' && !w.canProceed)).toBe(true);

      const cyrillic = analyzeProjectRequest(
        'Здравствуйте, нам нужен современный сайт для нашей студии дизайна к марту.'
      );
      expect(cyrillic.warnings.some((w) => w.type === 'non_english' && !w.canProceed)).toBe(true);
    });
  });

  describe('12 categories & labels on samples', () => {
    it('checks all 12 categories every time', () => {
      const vague = SAMPLE_REQUESTS.find((s) => s.id === 'vague')!.text;
      const res = analyzeProjectRequest(vague);
      expect(res.findings.map((f) => f.category)).toEqual(CATEGORY_DISPLAY_ORDER);
      expect(res.findings).toHaveLength(12);
    });

    it('flags vague terms and marks uncertain items Unclear on the vague sample', () => {
      const vague = SAMPLE_REQUESTS.find((s) => s.id === 'vague')!.text;
      const res = analyzeProjectRequest(vague);

      const vagueTermsFound = res.vagueTerms.map((v) => v.term.toLowerCase());
      expect(vagueTermsFound).toContain('modern');
      expect(vagueTermsFound).toContain('clean');
      expect(vagueTermsFound).toContain('user-friendly');
      expect(vagueTermsFound).toContain('asap');
      expect(vagueTermsFound).toContain('quickly');

      const design = res.findings.find((f) => f.category === 'design')!;
      expect(design.label).toBe('unclear');
      expect(design.originalQuotes.length).toBeGreaterThan(0);

      const deadline = res.findings.find((f) => f.category === 'deadline')!;
      expect(deadline.label).toBe('unclear');

      const budget = res.findings.find((f) => f.category === 'budget')!;
      expect(budget.label).toBe('missing');
      expect(budget.originalQuotes).toHaveLength(0);
    });

    it('marks clear items Confirmed on the detailed sample and populates brief', () => {
      const detailed = SAMPLE_REQUESTS.find((s) => s.id === 'detailed')!.text;
      const res = analyzeProjectRequest(detailed);

      expect(res.findings.find((f) => f.category === 'pages')?.label).toBe('confirmed');
      expect(res.findings.find((f) => f.category === 'deadline')?.label).toBe('confirmed');
      expect(res.findings.find((f) => f.category === 'budget')?.label).toBe('confirmed');
      expect(res.findings.find((f) => f.category === 'hosting')?.label).toBe('confirmed');
      expect(res.findings.find((f) => f.category === 'revisions')?.label).toBe('confirmed');
      expect(res.findings.find((f) => f.category === 'responsibilities')?.label).toBe('confirmed');
      expect(res.findings.find((f) => f.category === 'definition_of_done')?.label).toBe('confirmed');
    });
  });

  describe('Negations and exclusions', () => {
    it('does NOT turn "no payment feature" or "no login" into requested features', () => {
      const text =
        'We need a simple company website with Home, About, and Contact pages. Include a contact form. No payment feature or login needed.';
      const res = analyzeProjectRequest(text);
      const features = res.findings.find((f) => f.category === 'features')!;

      expect(features.summary.toLowerCase()).not.toContain('requested: payment');
      expect(features.excludedNotes).toContain('Payment / Stripe checkout');
      expect(features.excludedNotes).toContain('User login / accounts');
      expect(features.summary).toContain('Contact / inquiry form');
    });
  });

  describe('Three improvements: Source tracing, Contradictions, Client reply loop', () => {
    it('provides exact character offsets for source tracing', () => {
      const vague = SAMPLE_REQUESTS.find((s) => s.id === 'vague')!.text;
      const res = analyzeProjectRequest(vague);

      for (const finding of res.findings) {
        for (const q of finding.originalQuotes) {
          expect(res.analyzedText.slice(q.startIndex, q.endIndex)).toBe(q.quote);
        }
      }
      for (const v of res.vagueTerms) {
        expect(res.analyzedText.slice(v.startIndex, v.endIndex)).toBe(v.term);
      }
    });

    it('detects contradiction warnings on one-page vs separate pages and never picks one', () => {
      const contradictory = SAMPLE_REQUESTS.find((s) => s.id === 'contradictory')!.text;
      const res = analyzeProjectRequest(contradictory);

      expect(res.contradictions.length).toBeGreaterThanOrEqual(3);
      const pageContra = res.contradictions.find((c) => c.category === 'pages');
      expect(pageContra).toBeDefined();
      expect(pageContra!.quoteA.quote.toLowerCase()).toContain('one-page');
      expect(pageContra!.quoteB.quote.toLowerCase()).toContain('separate');

      // Contradicted categories must stay Unclear (never Confirmed) in brief
      const pagesFinding = res.findings.find((f) => f.category === 'pages')!;
      expect(pagesFinding.label).toBe('unclear');
      const pagesBrief = res.brief.sections.find((s) => s.category === 'pages')!;
      expect(pagesBrief.value).toBe('To be confirmed');
      expect(pagesBrief.isConfirmed).toBe(false);
    });

    it('applies client reply to mark item Confirmed with separate provenance', () => {
      const vague = SAMPLE_REQUESTS.find((s) => s.id === 'vague')!.text;
      const initial = analyzeProjectRequest(vague);
      const deadlineBefore = initial.findings.find((f) => f.category === 'deadline')!;
      const originalQuoteCount = deadlineBefore.originalQuotes.length;

      const updated = applyClientReplyToResult(initial, 'deadline', 'Launch confirmed for 14 May 2026.');
      const deadlineAfter = updated.findings.find((f) => f.category === 'deadline')!;

      expect(deadlineAfter.label).toBe('confirmed');
      expect(deadlineAfter.provenance).toBe('client_reply');
      expect(deadlineAfter.clientReply).toBe('Launch confirmed for 14 May 2026.');
      // Original quotes preserved separately
      expect(deadlineAfter.originalQuotes).toHaveLength(originalQuoteCount);

      const briefDeadline = updated.brief.sections.find((s) => s.category === 'deadline')!;
      expect(briefDeadline.isConfirmed).toBe(true);
      expect(briefDeadline.provenance).toBe('client_reply');
      expect(briefDeadline.value).toBe('Launch confirmed for 14 May 2026.');

      const copied = formatBriefForCopy(updated.brief);
      expect(copied).toContain('Launch confirmed for 14 May 2026.');
      expect(copied).toContain('[From client reply]');
    });
  });

  describe('Questions prioritization, user edits, and copy output', () => {
    it('caps client questions at 7 and orders scope -> deadline -> content -> rest', () => {
      const vague = SAMPLE_REQUESTS.find((s) => s.id === 'vague')!.text;
      const res = analyzeProjectRequest(vague);

      expect(res.questions.length).toBeLessThanOrEqual(7);
      expect(res.questions.length).toBeGreaterThan(0);

      const orderMap = { scope: 1, deadline: 2, content: 3, other: 4 };
      for (let i = 1; i < res.questions.length; i++) {
        expect(orderMap[res.questions[i].priorityGroup]).toBeGreaterThanOrEqual(
          orderMap[res.questions[i - 1].priorityGroup]
        );
      }
    });

    it('supports overriding a label, deleting a wrong finding, and copying edited brief/questions', () => {
      const vague = SAMPLE_REQUESTS.find((s) => s.id === 'vague')!.text;
      const initial = analyzeProjectRequest(vague);

      const overridden = updateFindingLabelInResult(initial, 'budget', 'confirmed');
      expect(overridden.findings.find((f) => f.category === 'budget')?.label).toBe('confirmed');

      const deleted = deleteFindingInResult(overridden, 'hosting');
      expect(deleted.findings.find((f) => f.category === 'hosting')?.isDeleted).toBe(true);

      deleted.brief.projectTitle = 'Northwood Architecture Rebuild';
      deleted.brief.additionalNotes = 'Confirmed on discovery call.';
      const briefText = formatBriefForCopy(deleted.brief);
      expect(briefText).toContain('# Northwood Architecture Rebuild');
      expect(briefText).toContain('Confirmed on discovery call.');
      expect(briefText).toContain('To be confirmed');

      const questionsText = formatQuestionsForCopy(deleted.questions);
      expect(questionsText).toContain('1.');
    });
  });
});
