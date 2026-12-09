export interface SampleRequest {
  id: 'vague' | 'detailed' | 'contradictory';
  label: string;
  caption: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: 'vague',
    label: 'Vague',
    caption: 'Casual chat note full of assumptions waiting to happen',
    text: `Hey! We need a new website for our architecture studio. We want something modern, clean and user-friendly so clients take us seriously. Probably maybe five pages or so, nothing too complicated. We'd love to launch ASAP or sometime next month if we can move quickly. We'll send over some notes and photos soon. Also no payment feature or login needed. Let us know how fast you can turn this around!`,
  },
  {
    id: 'detailed',
    label: 'Detailed',
    caption: 'Clear scope, confirmed date, explicit exclusions, and owners',
    text: `Subject: Website rebuild brief for Northfield Botanicals

Goal: Replace our outdated site so wholesale buyers and independent garden shops can review our seasonal catalog and submit wholesale inquiries.
Target audience: Independent garden centers, landscape architects, and boutique florists across the Pacific Northwest.

Pages needed: Home, Wholesale Catalog, About Our Farm, Care Guides, and Contact.
Features: Include a wholesale inquiry form with fields for business name and resale ID, an embedded seasonal PDF download, and an email newsletter signup. No e-commerce checkout or online payment processing.

Content & design: All copy and 24 high-resolution product photos are finalized and stored in our shared Google Drive folder. Visual direction should match our print catalog: warm cream paper tones, forest green accents, and crisp serif headings meeting WCAG AA contrast.

Timeline & budget: Launch date is 15 May 2026. Approved budget is $4,800 fixed.
Responsibilities: Our marketing lead Sarah will approve wireframes within 48 hours and supply final copy. You handle design, responsive build, form routing, and DNS cutover.
Hosting & revisions: Deploy on our existing Netlify account. Scope includes 2 rounds of revisions prior to launch.
Definition of done: Site live on northfieldbotanicals.com, tested on iOS Safari and desktop Chrome, with wholesale form submissions confirmed arriving at orders@northfieldbotanicals.com.`,
  },
  {
    id: 'contradictory',
    label: 'Contradictory',
    caption: 'Conflicting scope, dates, and feature exclusions in one message',
    text: `Hi team — looking to get our accounting consultancy site rebuilt.
Goal is to generate qualified discovery calls from small retail business owners.
We just want a simple one-page site to keep things lightweight and easy to navigate. At the same time, we definitely need separate About, Services, Pricing, and Contact pages in the top navigation bar.

We don't need any payment feature or checkout flow on the website. Also clients should be able to pay retainers online via Stripe checkout right from the pricing section.

Deadline: We have a trade show coming up, so it must launch by 10 April 2026. That said, there's no rush at all—whenever it's ready later in the summer is totally fine too.

We want something sleek and intuitive. Budget is $3,000. Copy isn't written yet, so we'll figure that out later.`,
  },
];
