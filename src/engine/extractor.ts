import {
  AnalysisResult,
  BriefSection,
  CategoryId,
  ChecklistItem,
  ClientQuestion,
  ContradictionWarning,
  EditableBrief,
  Finding,
  FindingLabel,
  InputWarning,
  QuoteMatch,
  VagueTermFlag,
} from '../types/brief';
import { CATEGORY_DISPLAY_ORDER, CATEGORY_MAP } from './categories';

export const MAX_INPUT_CHARS = 20000;
export const MIN_INPUT_CHARS = 25;
export const MIN_INPUT_WORDS = 5;

interface SentenceSpan {
  text: string;
  startIndex: number;
  endIndex: number;
}

interface ClauseSpan {
  text: string;
  startIndex: number;
  endIndex: number;
  isNegated: boolean;
}

interface VagueRule {
  term: string;
  pattern: RegExp;
  category: CategoryId;
  whatNeedsDeciding: string;
}

const VAGUE_RULES: VagueRule[] = [
  {
    term: 'modern',
    pattern: /\bmodern\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Ask for 2–3 reference sites or concrete layout, typography, and color preferences.',
  },
  {
    term: 'clean',
    pattern: /\bclean\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Clarify what "clean" means here (whitespace density, minimal navigation, or fewer sections).',
  },
  {
    term: 'simple',
    pattern: /\bsimple\b/gi,
    category: 'pages',
    whatNeedsDeciding: 'Confirm exact page count and whether "simple" excludes forms, CMS, or animations.',
  },
  {
    term: 'sleek',
    pattern: /\bsleek\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Ask for visual examples so style expectations are concrete rather than subjective.',
  },
  {
    term: 'nice',
    pattern: /\bnice\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Replace with specific brand guidelines, moodboards, or accessibility standards.',
  },
  {
    term: 'minimalist',
    pattern: /\bminimal(?:ist)?\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Confirm how much copy and imagery stays on screen versus linked sub-pages.',
  },
  {
    term: 'user-friendly',
    pattern: /\buser[- ]friendly\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Define concrete usability criteria (mobile breakpoints, WCAG contrast, or primary user flow).',
  },
  {
    term: 'intuitive',
    pattern: /\bintuitive\b/gi,
    category: 'design',
    whatNeedsDeciding: 'Specify the primary visitor action and navigation structure to test against.',
  },
  {
    term: 'quickly',
    pattern: /\bquickly\b/gi,
    category: 'deadline',
    whatNeedsDeciding: 'Pin down an exact calendar launch date and milestone review turnaround.',
  },
  {
    term: 'fast',
    pattern: /\b(?:as fast as|how fast|fast)\b/gi,
    category: 'deadline',
    whatNeedsDeciding: 'Clarify whether "fast" refers to delivery timeline or page-load performance targets.',
  },
  {
    term: 'ASAP',
    pattern: /\basap\b/gi,
    category: 'deadline',
    whatNeedsDeciding: 'Replace ASAP with an exact target date and identify any hard external event driving it.',
  },
  {
    term: 'soon',
    pattern: /\bsoon\b/gi,
    category: 'deadline',
    whatNeedsDeciding: 'Agree on a specific launch date and whether copy/assets will be ready before work starts.',
  },
  {
    term: 'sometime',
    pattern: /\bsometime(?:\s+next\s+month|\s+this\s+quarter)?\b/gi,
    category: 'deadline',
    whatNeedsDeciding: 'Confirm a target launch week or date and client feedback windows.',
  },
  {
    term: 'maybe',
    pattern: /\bmaybe\b/gi,
    category: 'pages',
    whatNeedsDeciding: 'Lock in an exact list instead of an estimate so scope does not drift.',
  },
  {
    term: 'or so',
    pattern: /\bor so\b/gi,
    category: 'pages',
    whatNeedsDeciding: 'Confirm the exact count and names of items rather than an open-ended range.',
  },
  {
    term: 'nothing too complicated',
    pattern: /\bnothing too complicated\b/gi,
    category: 'features',
    whatNeedsDeciding: 'List exact interactive features included and explicitly mark everything else out of scope.',
  },
  {
    term: 'some notes',
    pattern: /\bsome notes(?:\s+and\s+photos)?\b/gi,
    category: 'content',
    whatNeedsDeciding: 'Confirm who writes final copy, how many images exist, and the delivery date for assets.',
  },
  {
    term: 'figure that out later',
    pattern: /\bfigure (?:that|it|this) out later\b/gi,
    category: 'content',
    whatNeedsDeciding: 'Set a firm owner and due date for copy so design and build do not stall.',
  },
  {
    term: 'around',
    pattern: /\baround\s+\$?\d+/gi,
    category: 'budget',
    whatNeedsDeciding: 'Confirm whether this figure is a hard cap or an approximate midpoint.',
  },
  {
    term: 'etc.',
    pattern: /\betc\.?\b/gi,
    category: 'features',
    whatNeedsDeciding: 'Replace "etc." with a closed list of deliverables so nothing is assumed.',
  },
];

const WEBSITE_KEYWORDS = [
  'website',
  'web site',
  'site',
  'web app',
  'webapp',
  'webpage',
  'web page',
  'landing page',
  'homepage',
  'home page',
  'pages',
  'one-page',
  'single-page',
  'domain',
  'dns',
  'hosting',
  'netlify',
  'vercel',
  'wordpress',
  'webflow',
  'shopify',
  'squarespace',
  'wix',
  'cms',
  'seo',
  'responsive',
  'browser',
  'navigation',
  'nav bar',
  'navbar',
  'contact form',
  'inquiry form',
  'checkout',
  'e-commerce',
  'ecommerce',
  'online store',
  'wireframe',
  'url',
  'html',
  'react',
  'portfolio site',
];

const NON_WEBSITE_SIGNALS = [
  'catering',
  'wedding cake',
  'plumbing',
  'pipe leak',
  'roof repair',
  'oil change',
  'brake pad',
  'print flyer',
  'print brochure',
  'business card printing',
  't-shirt printing',
  'grocery list',
  'recipe',
  'ingredients',
  'dental appointment',
  'airport pickup',
];

const NON_ENGLISH_STOPWORDS = [
  'hola',
  'necesitamos',
  'sitio',
  'pagina',
  'páginas',
  'para',
  'presupuesto',
  'gracias',
  'buenos',
  'bonjour',
  'nous',
  'besoin',
  'pour',
  'avec',
  'merci',
  'projet',
  'hallo',
  'wir',
  'brauchen',
  'eine',
  'webseite',
  'danke',
  'ciao',
  'abbiamo',
  'bisogno',
  'grazie',
  'olá',
  'precisamos',
  'obrigado',
  'que',
  'les',
  'des',
  'une',
  'und',
  'nicht',
];

const ENGLISH_ANCHOR_WORDS = [
  'the',
  'and',
  'for',
  'with',
  'we',
  'our',
  'need',
  'want',
  'website',
  'site',
  'page',
  'pages',
  'by',
  'is',
  'are',
  'to',
  'of',
  'in',
  'on',
  'a',
];

const NEGATION_TRIGGER_RE =
  /\b(no|not|without|skip|exclude|excluding|don't\s+need|do\s+not\s+need|don't\s+want|do\s+not\s+want|won't\s+need|will\s+not\s+need|doesn't\s+need|does\s+not\s+need|no\s+need\s+for|never|avoid)\b/i;

const FEATURE_PATTERNS: Array<{ label: string; regex: RegExp; canonical: string }> = [
  { label: 'Contact / inquiry form', regex: /\b(?:contact|inquiry|quote|lead)\s+form\b/i, canonical: 'form' },
  { label: 'Newsletter signup', regex: /\bnewsletter(?:\s+signup|\s+form)?\b/i, canonical: 'newsletter' },
  { label: 'Payment / Stripe checkout', regex: /\b(?:payment(?:\s+feature|\s+processing)?|checkout(?:\s+flow)?|stripe(?:\s+checkout)?|pay\s+(?:online|retainers|invoices))\b/i, canonical: 'payment' },
  { label: 'E-commerce / online store', regex: /\b(?:e-?commerce|online\s+store|shopping\s+cart|cart)\b/i, canonical: 'ecommerce' },
  { label: 'User login / accounts', regex: /\b(?:login|sign\s+in|user\s+accounts?|member\s+portal)\b/i, canonical: 'login' },
  { label: 'Booking / scheduling embed', regex: /\b(?:booking|calendly|appointment\s+scheduling)\b/i, canonical: 'booking' },
  { label: 'PDF download', regex: /\bpdf\s+download\b/i, canonical: 'pdf' },
  { label: 'Blog / CMS', regex: /\b(?:blog|cms|content\s+management)\b/i, canonical: 'blog' },
  { label: 'Site search', regex: /\b(?:search\s+bar|site\s+search|search\s+feature)\b/i, canonical: 'search' },
  { label: 'Live chat', regex: /\blive\s+chat\b/i, canonical: 'chat' },
];

const KNOWN_PAGE_NAMES = [
  'home',
  'homepage',
  'about',
  'about us',
  'about our farm',
  'services',
  'pricing',
  'contact',
  'catalog',
  'wholesale catalog',
  'case studies',
  'portfolio',
  'work',
  'projects',
  'care guides',
  'faq',
  'faqs',
  'blog',
  'team',
  'testimonials',
];

function createId(prefix: string, index: number | string): string {
  return `${prefix}-${index}`;
}

export function validateInput(rawText: string): { warnings: InputWarning[]; analyzedText: string } {
  const warnings: InputWarning[] = [];
  const trimmed = rawText.trim();

  if (trimmed.length === 0) {
    warnings.push({
      type: 'empty',
      title: 'Nothing pasted yet',
      message: 'Paste an email, chat message, or project note above—or load one of the three sample requests to see how BriefReady works.',
      canProceed: false,
    });
    return { warnings, analyzedText: '' };
  }

  let analyzedText = rawText;
  if (rawText.length > MAX_INPUT_CHARS) {
    analyzedText = rawText.slice(0, MAX_INPUT_CHARS);
    warnings.push({
      type: 'too_long',
      title: 'Long request trimmed to 20,000 characters',
      message: `Your text is ${rawText.length.toLocaleString()} characters. BriefReady analyzed the first 20,000 characters to keep processing instant in your browser.`,
      canProceed: true,
    });
  }

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (trimmed.length < MIN_INPUT_CHARS || words.length < MIN_INPUT_WORDS) {
    warnings.push({
      type: 'too_short',
      title: 'Too short to analyze reliably',
      message: `Only ${words.length} word${words.length === 1 ? '' : 's'} provided. Paste the full client message (at least a few sentences) so BriefReady does not guess from fragments.`,
      canProceed: false,
    });
    return { warnings, analyzedText };
  }

  // Detect non-English scripts (Cyrillic, Arabic, CJK, Devanagari, Hangul, Thai, Greek, Hebrew)
  const letters = analyzedText.match(/\p{L}/gu) || [];
  const nonLatinLetters = analyzedText.match(/[\u0400-\u04FF\u0600-\u06FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0900-\u097F\u0E00-\u0E7F\u0590-\u05FF\u0370-\u03FF]/gu) || [];
  const lowerWords = analyzedText.toLowerCase().match(/\b[\p{L}']+\b/gu) || [];
  const nonEnglishHits = lowerWords.filter((w) => NON_ENGLISH_STOPWORDS.includes(w)).length;
  const englishHits = lowerWords.filter((w) => ENGLISH_ANCHOR_WORDS.includes(w)).length;

  const isNonLatinMajority = letters.length > 0 && nonLatinLetters.length / letters.length > 0.2;
  const isNonEnglishLatin = lowerWords.length >= 5 && nonEnglishHits >= 2 && nonEnglishHits >= englishHits;

  if (isNonLatinMajority || isNonEnglishLatin) {
    warnings.push({
      type: 'non_english',
      title: 'Non-English text detected',
      message: 'BriefReady uses browser-only English rules and does not translate or guess from non-English requests. Paste an English request or translated copy to analyze.',
      canProceed: false,
    });
    return { warnings, analyzedText };
  }

  // Detect non-website input
  const lower = analyzedText.toLowerCase();
  const hasWebsiteSignal = WEBSITE_KEYWORDS.some((kw) => new RegExp(`\\b${kw.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i').test(lower));
  const hasNonWebsiteSignal = NON_WEBSITE_SIGNALS.some((kw) => lower.includes(kw));

  if (!hasWebsiteSignal || (hasNonWebsiteSignal && !lower.includes('website') && !lower.includes('site'))) {
    warnings.push({
      type: 'non_website',
      title: 'This does not look like a website project request',
      message: 'BriefReady is tuned for website and web-product briefs. No website terms (pages, site, domain, hosting, forms) were detected, so extraction was paused rather than inventing scope.',
      canProceed: false,
    });
    return { warnings, analyzedText };
  }

  return { warnings, analyzedText };
}

export function segmentSentences(text: string): SentenceSpan[] {
  const spans: SentenceSpan[] = [];
  // Match lines or sentence-like chunks preserving exact offsets
  const lineRegex = /[^\n]+/g;
  let lineMatch: RegExpExecArray | null;

  while ((lineMatch = lineRegex.exec(text)) !== null) {
    const lineText = lineMatch[0];
    const lineStart = lineMatch.index;

    // Split line into sentences at . ! ? followed by space or end
    let cursor = 0;
    const sentenceEndRe = /[.!?]+(?=\s+|$)/g;
    let endMatch: RegExpExecArray | null;

    while ((endMatch = sentenceEndRe.exec(lineText)) !== null) {
      const rawEnd = endMatch.index + endMatch[0].length;
      const slice = lineText.slice(cursor, rawEnd);
      const leadingSpaces = slice.length - slice.trimStart().length;
      const trailingSpaces = slice.length - slice.trimEnd().length;
      const trimmed = slice.trim();

      if (trimmed.length > 0) {
        spans.push({
          text: trimmed,
          startIndex: lineStart + cursor + leadingSpaces,
          endIndex: lineStart + rawEnd - trailingSpaces,
        });
      }
      cursor = rawEnd;
    }

    if (cursor < lineText.length) {
      const slice = lineText.slice(cursor);
      const leadingSpaces = slice.length - slice.trimStart().length;
      const trailingSpaces = slice.length - slice.trimEnd().length;
      const trimmed = slice.trim();
      if (trimmed.length > 0) {
        spans.push({
          text: trimmed,
          startIndex: lineStart + cursor + leadingSpaces,
          endIndex: lineStart + lineText.length - trailingSpaces,
        });
      }
    }
  }

  return spans;
}

function splitSentenceIntoClauses(sentence: SentenceSpan): ClauseSpan[] {
  const clauses: ClauseSpan[] = [];
  const separatorRe = /;\s*|,\s+(?=(?:but|however|also|and\s+(?:no|not|without))\b)|(?:\s+—\s+|\s+-\s+)/gi;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  const pushClause = (rawStart: number, rawEnd: number) => {
    const raw = sentence.text.slice(rawStart, rawEnd);
    const lead = raw.length - raw.trimStart().length;
    const trail = raw.length - raw.trimEnd().length;
    const text = raw.trim();
    if (!text) return;

    // Also inspect comma-separated negation tail e.g. "Include X, no Y"
    const inlineNegMatch = text.match(/,\s+(no\s+|not\s+|without\s+|don't\s+need|do\s+not\s+need|won't\s+need)/i);
    if (inlineNegMatch && inlineNegMatch.index !== undefined) {
      const splitPoint = inlineNegMatch.index;
      const leftRaw = text.slice(0, splitPoint).trim();
      const rightRaw = text.slice(splitPoint + 1).trim();
      const leftStart = sentence.startIndex + rawStart + lead;
      if (leftRaw) {
        clauses.push({
          text: leftRaw,
          startIndex: leftStart,
          endIndex: leftStart + leftRaw.length,
          isNegated: NEGATION_TRIGGER_RE.test(leftRaw),
        });
      }
      if (rightRaw) {
        const rightOffset = text.indexOf(rightRaw, splitPoint);
        const rightStart = leftStart + rightOffset;
        clauses.push({
          text: rightRaw,
          startIndex: rightStart,
          endIndex: rightStart + rightRaw.length,
          isNegated: true,
        });
      }
      return;
    }

    const startIndex = sentence.startIndex + rawStart + lead;
    const endIndex = sentence.startIndex + rawEnd - trail;
    clauses.push({
      text,
      startIndex,
      endIndex,
      isNegated: NEGATION_TRIGGER_RE.test(text),
    });
  };

  while ((match = separatorRe.exec(sentence.text)) !== null) {
    pushClause(lastIdx, match.index);
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < sentence.text.length) {
    pushClause(lastIdx, sentence.text.length);
  }

  return clauses;
}

function toQuoteMatch(span: { text: string; startIndex: number; endIndex: number }, id: string): QuoteMatch {
  return {
    id,
    quote: span.text,
    startIndex: span.startIndex,
    endIndex: span.endIndex,
    provenance: 'original_request',
  };
}

function detectVagueTerms(text: string, sentences: SentenceSpan[]): VagueTermFlag[] {
  const flags: VagueTermFlag[] = [];
  let counter = 0;

  for (const rule of VAGUE_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const startIndex = match.index;
      const endIndex = match.index + match[0].length;
      const containingSentence = sentences.find(
        (s) => startIndex >= s.startIndex && endIndex <= s.endIndex
      );
      flags.push({
        id: createId('vague', ++counter),
        term: match[0],
        quote: containingSentence ? containingSentence.text : match[0],
        startIndex,
        endIndex,
        category: rule.category,
        whatNeedsDeciding: rule.whatNeedsDeciding,
      });
    }
  }

  return flags.sort((a, b) => a.startIndex - b.startIndex);
}

function detectContradictions(
  sentences: SentenceSpan[],
  clauses: ClauseSpan[]
): ContradictionWarning[] {
  const warnings: ContradictionWarning[] = [];
  let idCount = 0;

  // 1. One-page / single-page vs separate named pages or multi-page
  const onePageSentence = sentences.find((s) => /\b(?:one[- ]page|single[- ]page)\b/i.test(s.text));
  const multiPageSentence = sentences.find((s) => {
    if (onePageSentence && s.startIndex === onePageSentence.startIndex) return false;
    const hasSeparatePages = /\bseparate\s+(?:[a-z,\s]+\s+)?pages?\b/i.test(s.text);
    const hasMultiCount = /\b(?:[2-9]|1\d)\s+pages?\b/i.test(s.text);
    const namedPages = KNOWN_PAGE_NAMES.filter((p) =>
      new RegExp(`\\b${p.replace(/\s+/g, '\\s+')}\\b`, 'i').test(s.text)
    );
    return hasSeparatePages || hasMultiCount || (namedPages.length >= 2 && /\bpages?\b/i.test(s.text));
  });

  if (onePageSentence && multiPageSentence) {
    warnings.push({
      id: createId('contradiction', ++idCount),
      title: 'Conflicting page structure: one-page site vs separate pages',
      explanation:
        'The request asks for both a single/one-page site and multiple separate pages. BriefReady keeps both quotes and will not choose one.',
      quoteA: toQuoteMatch(onePageSentence, `cq-${idCount}-a`),
      quoteB: toQuoteMatch(multiPageSentence, `cq-${idCount}-b`),
      category: 'pages',
      suggestedQuestion:
        'You mentioned both a one-page site and separate pages—should this be a single scrolling page or a multi-page site with separate routes?',
    });
  }

  // 2. Urgent / fixed deadline vs no-rush / flexible timeline
  const urgentSentence = sentences.find(
    (s) =>
      /\b(?:must\s+launch|strict\s+deadline|hard\s+deadline|launch\s+date\s+is|\basap\b|by\s+\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)/i.test(
        s.text
      ) && !/\bno\s+rush\b/i.test(s.text)
  );
  const noRushSentence = sentences.find((s) =>
    /\b(?:no\s+rush|whenever\s+it'?s\s+ready|no\s+hurry|flexible\s+timeline|no\s+fixed\s+deadline)\b/i.test(
      s.text
    )
  );

  if (urgentSentence && noRushSentence) {
    warnings.push({
      id: createId('contradiction', ++idCount),
      title: 'Conflicting timeline: fixed deadline vs no rush',
      explanation:
        'One part sets a firm or urgent launch target while another says there is no rush. Confirm the real priority date.',
      quoteA: toQuoteMatch(urgentSentence, `cq-${idCount}-a`),
      quoteB: toQuoteMatch(noRushSentence, `cq-${idCount}-b`),
      category: 'deadline',
      suggestedQuestion:
        'Your message mentions both a specific deadline and "no rush"—is there a hard launch date we need to plan around?',
    });
  }

  // 3. Feature negated in one clause and requested in another
  for (const feat of FEATURE_PATTERNS) {
    const negatedClause = clauses.find((c) => c.isNegated && feat.regex.test(c.text));
    const positiveClause = clauses.find(
      (c) =>
        !c.isNegated &&
        feat.regex.test(c.text) &&
        (!negatedClause || c.startIndex !== negatedClause.startIndex)
    );
    if (negatedClause && positiveClause) {
      warnings.push({
        id: createId('contradiction', ++idCount),
        title: `Conflicting feature scope: ${feat.label}`,
        explanation:
          'This capability is explicitly excluded in one sentence and requested in another. Ask the client before adding or removing it.',
        quoteA: toQuoteMatch(negatedClause, `cq-${idCount}-a`),
        quoteB: toQuoteMatch(positiveClause, `cq-${idCount}-b`),
        category: 'features',
        suggestedQuestion: `One note says "${negatedClause.text}" while another mentions "${positiveClause.text}"—should ${feat.label.toLowerCase()} be included or excluded?`,
      });
    }
  }

  // 4. Content ready vs content not written
  const readyContentSentence = sentences.find((s) =>
    /\b(?:all\s+(?:copy|content)\s+(?:is|are)\s+(?:ready|finalized)|copy\s+(?:is|are)\s+finalized)\b/i.test(
      s.text
    )
  );
  const unreadyContentSentence = sentences.find((s) =>
    /\b(?:copy\s+isn'?t\s+written|haven'?t\s+written|need\s+you\s+to\s+write\s+(?:all\s+)?the\s+copy|figure\s+(?:that|copy)\s+out\s+later)\b/i.test(
      s.text
    )
  );
  if (readyContentSentence && unreadyContentSentence) {
    warnings.push({
      id: createId('contradiction', ++idCount),
      title: 'Conflicting content status: copy ready vs not written',
      explanation:
        'One line indicates copy is ready while another states it is still unwritten.',
      quoteA: toQuoteMatch(readyContentSentence, `cq-${idCount}-a`),
      quoteB: toQuoteMatch(unreadyContentSentence, `cq-${idCount}-b`),
      category: 'content',
      suggestedQuestion:
        'Is website copy finalized now, or will copywriting be needed before launch?',
    });
  }

  // 5. Conflicting budget numbers
  const budgetSentences = sentences.filter((s) =>
    /\b(?:budget|approved|spend|cost|price)\b/i.test(s.text) && /(?:[$£€]\s?\d[\d,]*(?:\.\d+)?k?)/i.test(s.text)
  );
  if (budgetSentences.length >= 2) {
    const firstAmount = budgetSentences[0].text.match(/[$£€]\s?\d[\d,]*(?:\.\d+)?k?/i)?.[0];
    const secondAmount = budgetSentences[1].text.match(/[$£€]\s?\d[\d,]*(?:\.\d+)?k?/i)?.[0];
    if (firstAmount && secondAmount && firstAmount.toLowerCase() !== secondAmount.toLowerCase()) {
      warnings.push({
        id: createId('contradiction', ++idCount),
        title: `Conflicting budget figures (${firstAmount} vs ${secondAmount})`,
        explanation: 'Two different budget numbers appear in the request.',
        quoteA: toQuoteMatch(budgetSentences[0], `cq-${idCount}-a`),
        quoteB: toQuoteMatch(budgetSentences[1], `cq-${idCount}-b`),
        category: 'budget',
        suggestedQuestion: `Two budget figures appear (${firstAmount} and ${secondAmount})—which amount is approved?`,
      });
    }
  }

  return warnings;
}

function hasVagueWordsInText(text: string): string[] {
  const hits: string[] = [];
  for (const rule of VAGUE_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    const m = regex.exec(text);
    if (m) hits.push(m[0]);
  }
  return hits;
}

function extractCategoryFinding(
  category: CategoryId,
  sentences: SentenceSpan[],
  clauses: ClauseSpan[],
  contradictions: ContradictionWarning[],
  vagueFlags: VagueTermFlag[]
): Finding {
  const catContradictions = contradictions.filter((c) => c.category === category);
  const catVagueTerms = Array.from(
    new Set(vagueFlags.filter((v) => v.category === category).map((v) => v.term))
  );

  const makeFinding = (
    label: FindingLabel,
    summary: string,
    quotes: SentenceSpan[],
    unclearReason?: string,
    excludedNotes: string[] = []
  ): Finding => ({
    id: `finding-${category}`,
    category,
    label,
    summary,
    originalQuotes: quotes.map((q, idx) => toQuoteMatch(q, `q-${category}-${idx}`)),
    provenance: 'original_request',
    unclearReason,
    flaggedVagueTerms: catVagueTerms,
    excludedNotes,
    isDeleted: false,
  });

  switch (category) {
    case 'goal': {
      const matches = sentences.filter((s) =>
        /\b(?:goal(?:\s+is)?|purpose|so\s+(?:clients|buyers|visitors|customers|users)|generate\s+(?:qualified\s+)?(?:leads|calls|inquiries)|replace\s+our\s+outdated\s+site|take\s+us\s+seriously)\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const vague = matches.flatMap((m) => hasVagueWordsInText(m.text));
      const concrete = matches.some((m) =>
        /\b(?:goal(?:\s+is)?:?|generate\s+(?:qualified\s+)?(?:leads|discovery\s+calls|inquiries)|submit\s+wholesale\s+inquiries|review\s+our\s+seasonal\s+catalog|replace\s+our\s+outdated\s+site)\b/i.test(
          m.text
        )
      );
      if (concrete && vague.length === 0) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Goal is described broadly without a measurable visitor outcome or conversion action.'
      );
    }

    case 'audience': {
      const matches = sentences.filter((s) =>
        /\b(?:target\s+audience|audience|wholesale\s+buyers|garden\s+centers|landscape\s+architects|florists|small\s+retail\s+business\s+owners|b2b|b2c|for\s+our\s+(?:clients|customers|visitors|members|students|patients))\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const concrete = matches.some((m) =>
        /\b(?:target\s+audience|wholesale\s+buyers|garden\s+centers|landscape\s+architects|small\s+retail\s+business\s+owners|florists|enterprise|founders|patients|students)\b/i.test(
          m.text
        )
      );
      if (concrete) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Audience is only implied ("clients") without specifying who they are or what they need.'
      );
    }

    case 'pages': {
      const matches = sentences.filter((s) =>
        /\b(?:pages?\s+needed|pages?|one[- ]page|single[- ]page|navigation|nav\s+bar|sections?)\b/i.test(
          s.text
        )
      );
      if (catContradictions.length > 0) {
        return makeFinding(
          'unclear',
          'Contradictory page structure stated (both one-page and separate pages).',
          matches,
          catContradictions[0].explanation
        );
      }
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const hasHedge = matches.some((m) => /\b(?:maybe|probably|or\s+so|around|roughly|a\s+few|several)\b/i.test(m.text));
      const namedPages = KNOWN_PAGE_NAMES.filter((p) =>
        matches.some((m) => new RegExp(`\\b${p.replace(/\s+/g, '\\s+')}\\b`, 'i').test(m.text))
      );
      const isSinglePageConfirmed =
        matches.some((m) => /\b(?:one[- ]page|single[- ]page)\b/i.test(m.text)) && !hasHedge;

      if (!hasHedge && (namedPages.length >= 2 || isSinglePageConfirmed)) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Page count or list is tentative—confirm the exact page names before scoping.'
      );
    }

    case 'features': {
      const positiveFeatures: string[] = [];
      const positiveQuotes: SentenceSpan[] = [];
      const excludedNotes: string[] = [];
      const excludedQuotes: SentenceSpan[] = [];

      for (const clause of clauses) {
        for (const feat of FEATURE_PATTERNS) {
          if (feat.regex.test(clause.text)) {
            if (clause.isNegated) {
              if (!excludedNotes.includes(feat.label)) {
                excludedNotes.push(feat.label);
              }
              if (!excludedQuotes.some((q) => q.startIndex === clause.startIndex)) {
                excludedQuotes.push({
                  text: clause.text,
                  startIndex: clause.startIndex,
                  endIndex: clause.endIndex,
                });
              }
            } else {
              if (!positiveFeatures.includes(feat.label)) {
                positiveFeatures.push(feat.label);
              }
              if (!positiveQuotes.some((q) => q.startIndex === clause.startIndex)) {
                positiveQuotes.push({
                  text: clause.text,
                  startIndex: clause.startIndex,
                  endIndex: clause.endIndex,
                });
              }
            }
          }
        }
      }

      // Also catch explicit "Features:" line or generic feature mentions
      const genericFeatureSentences = sentences.filter((s) =>
        /\b(?:features?:|include\s+(?:a|an)|nothing\s+too\s+complicated|integrations?|fields\s+for)\b/i.test(
          s.text
        )
      );
      for (const gs of genericFeatureSentences) {
        if (
          !NEGATION_TRIGGER_RE.test(gs.text) &&
          !positiveQuotes.some((q) => q.startIndex <= gs.startIndex && q.endIndex >= gs.endIndex)
        ) {
          positiveQuotes.push(gs);
        }
      }

      if (catContradictions.length > 0) {
        const allQuotes = [...positiveQuotes, ...excludedQuotes];
        return makeFinding(
          'unclear',
          catContradictions.map((c) => c.title).join('; '),
          allQuotes,
          catContradictions[0].explanation,
          excludedNotes
        );
      }

      if (positiveFeatures.length === 0 && positiveQuotes.length === 0 && excludedNotes.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }

      if (positiveFeatures.length > 0) {
        const hasVague = positiveQuotes.some((q) => hasVagueWordsInText(q.text).length > 0);
        if (!hasVague) {
          const summaryParts = [positiveFeatures.join(', ')];
          if (excludedNotes.length > 0) {
            summaryParts.push(`Excluded: ${excludedNotes.join(', ')}`);
          }
          return makeFinding(
            'confirmed',
            summaryParts.join(' · '),
            [...positiveQuotes, ...excludedQuotes],
            undefined,
            excludedNotes
          );
        }
      }

      if (positiveFeatures.length === 0 && excludedNotes.length > 0) {
        return makeFinding(
          'unclear',
          `Only exclusions stated (${excludedNotes.join(', ')}); requested features not listed.`,
          excludedQuotes,
          'Client stated what they do NOT want, but has not confirmed which interactive features are required.',
          excludedNotes
        );
      }

      return makeFinding(
        'unclear',
        positiveQuotes.map((q) => q.text).join(' '),
        positiveQuotes,
        'Feature scope uses vague phrasing; confirm exact forms, integrations, and interactive behaviors.',
        excludedNotes
      );
    }

    case 'content': {
      const matches = sentences.filter((s) =>
        /\b(?:copy|content|photos?|images?|photography|assets?|google\s+drive|dropbox|text|wording|notes\s+and\s+photos)\b/i.test(
          s.text
        )
      );
      if (catContradictions.length > 0) {
        return makeFinding(
          'unclear',
          'Conflicting statements on whether copy is finalized.',
          matches,
          catContradictions[0].explanation
        );
      }
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const isConfirmed = matches.some((m) =>
        /\b(?:finalized|stored\s+in|shared\s+google\s+drive|ready\s+in|will\s+supply\s+final\s+copy|provided\s+all\s+(?:copy|text))\b/i.test(
          m.text
        )
      );
      const isVagueOrUnready = matches.some((m) =>
        /\b(?:soon|some\s+notes|isn'?t\s+written|haven'?t\s+written|figure\s+(?:that|it|copy)\s+out\s+later|maybe)\b/i.test(
          m.text
        )
      );
      if (isConfirmed && !isVagueOrUnready) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Content readiness, volume, and delivery date are not yet locked in.'
      );
    }

    case 'design': {
      const matches = sentences.filter((s) =>
        /\b(?:design|visual\s+direction|brand|colors?|tones?|palette|fonts?|typography|serif|sans|wcag|contrast|print\s+catalog|modern|clean|sleek|minimalist|user[- ]friendly|intuitive|nice|look\s+and\s+feel)\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const concreteDesign = matches.some((m) =>
        /\b(?:wcag|contrast|serif|print\s+catalog|brand\s+guidelines?|figma|tones?|green|cream|hex|#[\da-f]{3,6}|typography)\b/i.test(
          m.text
        )
      );
      const vagueHits = matches.flatMap((m) => hasVagueWordsInText(m.text));
      if (concreteDesign && vagueHits.length === 0) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Subjective style terms need concrete reference sites, brand colors, or accessibility targets.'
      );
    }

    case 'deadline': {
      const matches = sentences.filter((s) =>
        /\b(?:deadline|launch\s+date|live\s+by|launch(?:\s+by)?|asap|soon|next\s+month|no\s+rush|summer|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec|turn\s+this\s+around|how\s+fast|q[1-4])\b/i.test(
          s.text
        )
      );
      if (catContradictions.length > 0) {
        return makeFinding(
          'unclear',
          'Conflicting timeline statements (fixed deadline vs no rush).',
          matches,
          catContradictions[0].explanation
        );
      }
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const hasExactDate = matches.some((m) =>
        /(?:\b\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)(?:\s+\d{4})?\b|\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b)/i.test(
          m.text
        )
      );
      const hasVagueTime = matches.some((m) =>
        /\b(?:asap|soon|sometime|next\s+month|maybe|quickly|how\s+fast|no\s+rush|whenever)\b/i.test(
          m.text
        )
      );
      if (hasExactDate && !hasVagueTime) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'No firm calendar date (day + month) is confirmed—clarify target launch date and review milestones.'
      );
    }

    case 'budget': {
      const matches = sentences.filter((s) =>
        /\b(?:budget|cost|price|fee|rate|quote|approved|spend)\b/i.test(s.text) ||
        /[$£€]\s?\d[\d,]*(?:\.\d+)?k?/i.test(s.text)
      );
      if (catContradictions.length > 0) {
        return makeFinding(
          'unclear',
          'Conflicting budget figures mentioned.',
          matches,
          catContradictions[0].explanation
        );
      }
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const hasAmount = matches.some((m) => /[$£€]\s?\d[\d,]*(?:\.\d+)?k?/i.test(m.text));
      const hasVagueBudget = matches.some((m) =>
        /\b(?:around|roughly|approx|maybe|tbd|not\s+sure|flexible)\b/i.test(m.text)
      );
      if (hasAmount && !hasVagueBudget) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Budget figure is approximate or unconfirmed—agree on a fixed fee or cap.'
      );
    }

    case 'definition_of_done': {
      const matches = sentences.filter((s) =>
        /\b(?:definition\s+of\s+done|done\s+when|acceptance\s+criteria|tested\s+on|verified|confirmed\s+arriving|live\s+on\s+[a-z0-9.-]+\.[a-z]{2,}|qa\s+passed)\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const concrete = matches.some((m) =>
        /\b(?:tested\s+on|confirmed\s+arriving|live\s+on|safari|chrome|definition\s+of\s+done|qa)\b/i.test(
          m.text
        )
      );
      if (concrete) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Completion checks (browsers, devices, form routing tests) are not clearly defined.'
      );
    }

    case 'responsibilities': {
      const matches = sentences.filter((s) =>
        /\b(?:responsibilit(?:y|ies)|will\s+approve|you\s+handle|we\s+handle|our\s+(?:marketing\s+lead|team)|owner|who\s+writes|within\s+\d+\s+hours)\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const concrete = matches.some((m) =>
        /\b(?:responsibilit(?:y|ies)|will\s+approve|you\s+handle|we\s+handle|within\s+\d+\s+hours)\b/i.test(
          m.text
        )
      );
      if (concrete) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Ownership for copy, approvals, and DNS/launch tasks is ambiguous.'
      );
    }

    case 'hosting': {
      const matches = sentences.filter((s) =>
        /\b(?:hosting|hosted|deploy(?:\s+on)?|netlify|vercel|aws|cloudflare|wordpress|webflow|shopify|squarespace|wix|godaddy|server|dns\s+cutover)\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const concrete = matches.some((m) =>
        /\b(?:netlify|vercel|aws|cloudflare|webflow|shopify|squarespace|wordpress|existing\s+[a-z]+\s+account)\b/i.test(
          m.text
        )
      );
      const vague = matches.some((m) => /\b(?:not\s+sure|maybe|tbd|wherever)\b/i.test(m.text));
      if (concrete && !vague) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Hosting provider and account ownership are not yet specified.'
      );
    }

    case 'revisions': {
      const matches = sentences.filter((s) =>
        /\b(?:revisions?|rounds?\s+of\s+(?:revisions?|feedback|edits?)|iterations?|change\s+requests?)\b/i.test(
          s.text
        )
      );
      if (matches.length === 0) {
        return makeFinding('missing', 'Not mentioned in the request.', []);
      }
      const hasCount = matches.some((m) => /\b(?:\d+|one|two|three|four)\s+rounds?\b/i.test(m.text));
      if (hasCount) {
        return makeFinding('confirmed', matches.map((m) => m.text).join(' '), matches);
      }
      return makeFinding(
        'unclear',
        matches.map((m) => m.text).join(' '),
        matches,
        'Number of included revision rounds is not specified.'
      );
    }
  }
}

function buildQuestionText(finding: Finding, contradictions: ContradictionWarning[]): { question: string; reason: string } {
  const catContradiction = contradictions.find((c) => c.category === finding.category);
  if (catContradiction) {
    return {
      question: catContradiction.suggestedQuestion,
      reason: `Contradiction detected: ${catContradiction.title}`,
    };
  }

  const labelStatus = finding.label === 'missing' ? 'Missing' : 'Unclear';
  switch (finding.category) {
    case 'goal':
      return {
        question: 'What is the single primary action visitors should take on this site (e.g., submit an inquiry, book a call, or browse a catalog)?',
        reason: `${labelStatus}: Goal needs a concrete outcome.`,
      };
    case 'pages':
      return {
        question: 'Can you confirm the exact list of page names to include in the initial launch?',
        reason: `${labelStatus}: Scope needs an exact page list.`,
      };
    case 'features':
      return {
        question: 'Which exact interactive features are needed at launch (e.g., contact form fields, newsletter, embeds), and is anything else out of scope?',
        reason: `${labelStatus}: Feature boundaries need confirmation.`,
      };
    case 'deadline':
      return {
        question: 'What exact target launch date are we aiming for, and is it tied to a fixed event?',
        reason: `${labelStatus}: No confirmed calendar launch date.`,
      };
    case 'content':
      return {
        question: 'Who is writing the final website copy and supplying images, and when will all assets be ready?',
        reason: `${labelStatus}: Content readiness and owner are unconfirmed.`,
      };
    case 'budget':
      return {
        question: 'What is the approved budget or budget range for this website?',
        reason: `${labelStatus}: Budget is needed to match scope.`,
      };
    case 'audience':
      return {
        question: 'Who is the primary target audience visiting the site?',
        reason: `${labelStatus}: Audience is not defined.`,
      };
    case 'design':
      return {
        question: 'Do you have brand guidelines, existing colors/fonts, or 2–3 reference websites that match the look you want?',
        reason: `${labelStatus}: Visual direction needs concrete references.`,
      };
    case 'definition_of_done':
      return {
        question: 'What checks need to pass before launch is considered complete (devices, browsers, form delivery)?',
        reason: `${labelStatus}: Acceptance criteria not stated.`,
      };
    case 'responsibilities':
      return {
        question: 'Who on your team will review deliverables and approve sign-off, and what turnaround time works?',
        reason: `${labelStatus}: Responsibilities are unconfirmed.`,
      };
    case 'hosting':
      return {
        question: 'Where will the site be hosted, and who owns the domain and hosting account?',
        reason: `${labelStatus}: Hosting and domain ownership not mentioned.`,
      };
    case 'revisions':
      return {
        question: 'How many rounds of revisions should be included in the project scope?',
        reason: `${labelStatus}: Revision allowance not specified.`,
      };
  }
}

export function buildBriefFromFindings(
  findings: Finding[],
  existingTitle = 'Website Project Brief',
  existingChecklist?: ChecklistItem[],
  existingNotes = ''
): EditableBrief {
  const activeFindings = findings.filter((f) => !f.isDeleted);
  const byCategory = new Map<CategoryId, Finding>();
  for (const f of activeFindings) {
    byCategory.set(f.category, f);
  }

  const sections: BriefSection[] = CATEGORY_DISPLAY_ORDER.map((categoryId) => {
    const meta = CATEGORY_MAP[categoryId];
    const finding = byCategory.get(categoryId);

    if (!finding || finding.label !== 'confirmed') {
      return {
        category: categoryId,
        title: meta.label,
        value: 'To be confirmed',
        isConfirmed: false,
        provenance: 'unconfirmed',
      };
    }

    const value =
      finding.provenance === 'client_reply' && finding.clientReply
        ? finding.clientReply
        : finding.summary;

    return {
      category: categoryId,
      title: meta.label,
      value,
      isConfirmed: true,
      provenance: finding.provenance,
    };
  });

  // Deliverables checklist built strictly from Confirmed items (pages, features, definition_of_done, hosting)
  const deliverablesChecklist: ChecklistItem[] = [];
  const checklistCategories: CategoryId[] = ['pages', 'features', 'definition_of_done', 'hosting'];

  for (const catId of checklistCategories) {
    const finding = byCategory.get(catId);
    if (finding && finding.label === 'confirmed') {
      const existing = existingChecklist?.find((c) => c.category === catId);
      const text =
        finding.provenance === 'client_reply' && finding.clientReply
          ? `${CATEGORY_MAP[catId].label}: ${finding.clientReply}`
          : `${CATEGORY_MAP[catId].label}: ${finding.summary}`;
      deliverablesChecklist.push({
        id: `check-${catId}`,
        text,
        category: catId,
        confirmed: true,
        provenance: finding.provenance,
        checked: existing ? existing.checked : false,
      });
    }
  }

  // Exclusions (explicit negations like "no payment feature")
  const exclusions = Array.from(
    new Set(activeFindings.flatMap((f) => f.excludedNotes))
  );

  return {
    projectTitle: existingTitle,
    sections,
    deliverablesChecklist,
    exclusions,
    additionalNotes: existingNotes,
  };
}

export function buildQuestionsFromFindings(
  findings: Finding[],
  contradictions: ContradictionWarning[],
  previousQuestions: ClientQuestion[] = []
): ClientQuestion[] {
  const prevByCat = new Map(previousQuestions.map((q) => [q.category, q]));

  const needsAnswer = findings
    .filter((f) => !f.isDeleted && (f.label === 'missing' || f.label === 'unclear'))
    .sort((a, b) => {
      // Contradictions surface first within scope/priority
      const aHasContra = contradictions.some((c) => c.category === a.category) ? 0 : 1;
      const bHasContra = contradictions.some((c) => c.category === b.category) ? 0 : 1;
      const groupOrder = { scope: 1, deadline: 2, content: 3, other: 4 };
      const aGroup = groupOrder[CATEGORY_MAP[a.category].priorityGroup];
      const bGroup = groupOrder[CATEGORY_MAP[b.category].priorityGroup];
      if (aGroup !== bGroup) return aGroup - bGroup;
      if (aHasContra !== bHasContra) return aHasContra - bHasContra;
      return CATEGORY_MAP[a.category].priorityWeight - CATEGORY_MAP[b.category].priorityWeight;
    });

  // Also include previously resolved questions from client replies so user sees them marked resolved
  const resolvedReplies = findings.filter(
    (f) => !f.isDeleted && f.label === 'confirmed' && f.provenance === 'client_reply'
  );

  const combined = [...needsAnswer];
  for (const r of resolvedReplies) {
    if (!combined.some((item) => item.category === r.category)) {
      combined.push(r);
    }
  }

  return combined.slice(0, 7).map((finding, index) => {
    const meta = CATEGORY_MAP[finding.category];
    const prev = prevByCat.get(finding.category);
    const { question, reason } = buildQuestionText(finding, contradictions);
    const isResolved = finding.label === 'confirmed' && finding.provenance === 'client_reply';

    return {
      id: `q-${finding.category}`,
      category: finding.category,
      priorityGroup: meta.priorityGroup,
      priorityRank: index + 1,
      question,
      reason,
      clientAnswer: prev?.clientAnswer ?? finding.clientReply ?? '',
      resolved: isResolved,
    };
  });
}

export function analyzeProjectRequest(rawText: string): AnalysisResult {
  const { warnings, analyzedText } = validateInput(rawText);
  const canProceed = warnings.every((w) => w.canProceed);

  if (!canProceed || !analyzedText.trim()) {
    const emptyFindings: Finding[] = CATEGORY_DISPLAY_ORDER.map((category) => ({
      id: `finding-${category}`,
      category,
      label: 'missing',
      summary: 'Not analyzed yet.',
      originalQuotes: [],
      provenance: 'original_request',
      flaggedVagueTerms: [],
      excludedNotes: [],
      isDeleted: false,
    }));

    return {
      rawText,
      analyzedText,
      warnings,
      findings: emptyFindings,
      vagueTerms: [],
      contradictions: [],
      questions: [],
      brief: buildBriefFromFindings(emptyFindings),
    };
  }

  const sentences = segmentSentences(analyzedText);
  const clauses = sentences.flatMap(splitSentenceIntoClauses);
  const vagueTerms = detectVagueTerms(analyzedText, sentences);
  const contradictions = detectContradictions(sentences, clauses);

  const findings = CATEGORY_DISPLAY_ORDER.map((category) =>
    extractCategoryFinding(category, sentences, clauses, contradictions, vagueTerms)
  );

  const questions = buildQuestionsFromFindings(findings, contradictions);
  const brief = buildBriefFromFindings(findings);

  return {
    rawText,
    analyzedText,
    warnings,
    findings,
    vagueTerms,
    contradictions,
    questions,
    brief,
  };
}

export function applyClientReplyToResult(
  result: AnalysisResult,
  category: CategoryId,
  answer: string
): AnalysisResult {
  const trimmed = answer.trim();
  if (!trimmed) return result;

  const updatedFindings: Finding[] = result.findings.map((f) => {
    if (f.category !== category) return f;
    return {
      ...f,
      label: 'confirmed',
      clientReply: trimmed,
      provenance: 'client_reply',
      unclearReason: undefined,
      isDeleted: false,
    };
  });

  const updatedQuestions = result.questions.map((q) =>
    q.category === category ? { ...q, clientAnswer: trimmed, resolved: true } : q
  );

  const updatedBrief = buildBriefFromFindings(
    updatedFindings,
    result.brief.projectTitle,
    result.brief.deliverablesChecklist,
    result.brief.additionalNotes
  );

  return {
    ...result,
    findings: updatedFindings,
    questions: updatedQuestions,
    brief: updatedBrief,
  };
}

export function updateFindingLabelInResult(
  result: AnalysisResult,
  category: CategoryId,
  newLabel: FindingLabel
): AnalysisResult {
  const updatedFindings: Finding[] = result.findings.map((f) => {
    if (f.category !== category) return f;
    return {
      ...f,
      label: newLabel,
      provenance: f.provenance === 'client_reply' ? 'client_reply' : 'user_edit',
      unclearReason: newLabel === 'unclear' ? f.unclearReason || 'Marked unclear by reviewer.' : undefined,
    };
  });

  return {
    ...result,
    findings: updatedFindings,
    questions: buildQuestionsFromFindings(updatedFindings, result.contradictions, result.questions),
    brief: buildBriefFromFindings(
      updatedFindings,
      result.brief.projectTitle,
      result.brief.deliverablesChecklist,
      result.brief.additionalNotes
    ),
  };
}

export function deleteFindingInResult(
  result: AnalysisResult,
  category: CategoryId
): AnalysisResult {
  const updatedFindings: Finding[] = result.findings.map((f) => {
    if (f.category !== category) return f;
    return {
      ...f,
      isDeleted: true,
    };
  });

  return {
    ...result,
    findings: updatedFindings,
    questions: buildQuestionsFromFindings(updatedFindings, result.contradictions, result.questions),
    brief: buildBriefFromFindings(
      updatedFindings,
      result.brief.projectTitle,
      result.brief.deliverablesChecklist,
      result.brief.additionalNotes
    ),
  };
}

export function formatBriefForCopy(brief: EditableBrief): string {
  const lines: string[] = [];
  lines.push(`# ${brief.projectTitle || 'Website Project Brief'}`);
  lines.push('');
  lines.push('## Project Details (Confirmed items only)');
  for (const section of brief.sections) {
    const tag =
      section.isConfirmed && section.provenance === 'client_reply'
        ? ' [From client reply]'
        : section.isConfirmed
        ? ''
        : '';
    lines.push(`- **${section.title}**: ${section.value}${tag}`);
  }

  lines.push('');
  lines.push('## Confirmed Deliverables Checklist');
  if (brief.deliverablesChecklist.length === 0) {
    lines.push('- [ ] To be confirmed — no deliverables confirmed yet.');
  } else {
    for (const item of brief.deliverablesChecklist) {
      const mark = item.checked ? 'x' : ' ';
      const replyTag = item.provenance === 'client_reply' ? ' (From client reply)' : '';
      lines.push(`- [${mark}] ${item.text}${replyTag}`);
    }
  }

  if (brief.exclusions.length > 0) {
    lines.push('');
    lines.push('## Explicit Exclusions (Out of Scope)');
    for (const ex of brief.exclusions) {
      lines.push(`- Excluded: ${ex}`);
    }
  }

  if (brief.additionalNotes.trim()) {
    lines.push('');
    lines.push('## Notes');
    lines.push(brief.additionalNotes.trim());
  }

  return lines.join('\n');
}

export function formatQuestionsForCopy(questions: ClientQuestion[]): string {
  const openQuestions = questions.filter((q) => !q.resolved);
  if (openQuestions.length === 0) {
    return 'All prioritized questions have been answered and confirmed.';
  }

  const lines: string[] = [
    'Hi — thanks for sending over the project details. To make sure we quote and build from facts rather than assumptions, could you confirm these points?',
    '',
  ];

  openQuestions.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${CATEGORY_MAP[q.category].label}] ${q.question}`);
  });

  return lines.join('\n');
}
