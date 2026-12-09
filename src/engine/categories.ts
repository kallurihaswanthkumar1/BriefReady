import { CategoryId, CategoryMeta } from '../types/brief';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'goal',
    label: 'Goal',
    shortLabel: 'GOAL',
    priorityGroup: 'scope',
    priorityWeight: 1,
    description: 'Primary business or project outcome the website must achieve.',
  },
  {
    id: 'pages',
    label: 'Pages',
    shortLabel: 'PAGES',
    priorityGroup: 'scope',
    priorityWeight: 2,
    description: 'Named pages, routes, or structural sections included in scope.',
  },
  {
    id: 'features',
    label: 'Features',
    shortLabel: 'FEATURES',
    priorityGroup: 'scope',
    priorityWeight: 3,
    description: 'Interactive capabilities, forms, integrations, and explicit exclusions.',
  },
  {
    id: 'deadline',
    label: 'Deadline',
    shortLabel: 'DEADLINE',
    priorityGroup: 'deadline',
    priorityWeight: 4,
    description: 'Confirmed launch date or milestone schedule.',
  },
  {
    id: 'content',
    label: 'Content',
    shortLabel: 'CONTENT',
    priorityGroup: 'content',
    priorityWeight: 5,
    description: 'Copy, photography, and media readiness and ownership.',
  },
  {
    id: 'budget',
    label: 'Budget',
    shortLabel: 'BUDGET',
    priorityGroup: 'other',
    priorityWeight: 6,
    description: 'Approved budget, range, or pricing constraint.',
  },
  {
    id: 'audience',
    label: 'Audience',
    shortLabel: 'AUDIENCE',
    priorityGroup: 'other',
    priorityWeight: 7,
    description: 'Target visitors, customers, or user groups.',
  },
  {
    id: 'design',
    label: 'Design',
    shortLabel: 'DESIGN',
    priorityGroup: 'other',
    priorityWeight: 8,
    description: 'Visual direction, brand assets, typography, and accessibility targets.',
  },
  {
    id: 'definition_of_done',
    label: 'Definition of done',
    shortLabel: 'DEFINITION OF DONE',
    priorityGroup: 'other',
    priorityWeight: 9,
    description: 'Acceptance criteria required to consider the launch complete.',
  },
  {
    id: 'responsibilities',
    label: 'Responsibilities',
    shortLabel: 'RESPONSIBILITIES',
    priorityGroup: 'other',
    priorityWeight: 10,
    description: 'Who supplies copy, approvals, build, and launch sign-off.',
  },
  {
    id: 'hosting',
    label: 'Hosting',
    shortLabel: 'HOSTING',
    priorityGroup: 'other',
    priorityWeight: 11,
    description: 'Hosting platform, domain ownership, and deployment account.',
  },
  {
    id: 'revisions',
    label: 'Revisions',
    shortLabel: 'REVISIONS',
    priorityGroup: 'other',
    priorityWeight: 12,
    description: 'Included feedback rounds and change policy.',
  },
];

export const CATEGORY_DISPLAY_ORDER: CategoryId[] = [
  'goal',
  'audience',
  'pages',
  'features',
  'content',
  'design',
  'deadline',
  'budget',
  'definition_of_done',
  'responsibilities',
  'hosting',
  'revisions',
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);
