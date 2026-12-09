export type CategoryId =
  | 'goal'
  | 'audience'
  | 'pages'
  | 'features'
  | 'content'
  | 'design'
  | 'deadline'
  | 'budget'
  | 'definition_of_done'
  | 'responsibilities'
  | 'hosting'
  | 'revisions';

export type FindingLabel = 'confirmed' | 'unclear' | 'missing';

export type FindingProvenance = 'original_request' | 'client_reply' | 'user_edit';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  priorityGroup: 'scope' | 'deadline' | 'content' | 'other';
  priorityWeight: number;
  description: string;
}

export interface QuoteMatch {
  id: string;
  quote: string;
  startIndex: number;
  endIndex: number;
  provenance: FindingProvenance;
}

export interface Finding {
  id: string;
  category: CategoryId;
  label: FindingLabel;
  summary: string;
  originalQuotes: QuoteMatch[];
  clientReply?: string;
  provenance: FindingProvenance;
  unclearReason?: string;
  flaggedVagueTerms: string[];
  excludedNotes: string[];
  isDeleted: boolean;
}

export interface VagueTermFlag {
  id: string;
  term: string;
  quote: string;
  startIndex: number;
  endIndex: number;
  category: CategoryId;
  whatNeedsDeciding: string;
}

export interface ContradictionWarning {
  id: string;
  title: string;
  explanation: string;
  quoteA: QuoteMatch;
  quoteB: QuoteMatch;
  category: CategoryId;
  suggestedQuestion: string;
}

export interface ClientQuestion {
  id: string;
  category: CategoryId;
  priorityGroup: 'scope' | 'deadline' | 'content' | 'other';
  priorityRank: number;
  question: string;
  reason: string;
  clientAnswer: string;
  resolved: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  category: CategoryId;
  confirmed: boolean;
  provenance: FindingProvenance;
  checked: boolean;
}

export interface BriefSection {
  category: CategoryId;
  title: string;
  value: string;
  isConfirmed: boolean;
  provenance: FindingProvenance | 'unconfirmed';
}

export interface EditableBrief {
  projectTitle: string;
  sections: BriefSection[];
  deliverablesChecklist: ChecklistItem[];
  exclusions: string[];
  additionalNotes: string;
}

export interface InputWarning {
  type: 'empty' | 'too_short' | 'too_long' | 'non_website' | 'non_english';
  title: string;
  message: string;
  canProceed: boolean;
}

export interface AnalysisResult {
  rawText: string;
  analyzedText: string;
  warnings: InputWarning[];
  findings: Finding[];
  vagueTerms: VagueTermFlag[];
  contradictions: ContradictionWarning[];
  questions: ClientQuestion[];
  brief: EditableBrief;
}
