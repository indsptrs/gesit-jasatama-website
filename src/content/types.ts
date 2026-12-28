import type { Page } from './routes';

export type Lang = 'id' | 'en';
export type Division = 'maintenance' | 'it' | 'trading';
export type Topic = Division | 'general';

export type Step = { name: string; text: string };
export type Row = [label: string, value: string];
export type Sheet = { title: string; rows: Row[] };

export type ServiceItem = {
  name: string;
  /** Kalimat di beranda. */
  summary: string;
  /** Kalimat di halaman layanan. */
  detail: string;
  work: string[];
  /** Data yang perlu disebutkan calon klien. */
  ask: string;
};

export type DivisionContent = {
  name: string;
  short: string;
  label: [string, string];
  tagline: string;
  title: string;
  intro: string;
  items: ServiceItem[];
  prep: { icon: string; name: string; hint: string }[];
};

export type Testimonial = { division: Division; quote: string; name: string; role: string };

/** Bentuk isi yang wajib dipenuhi kedua bahasa. Teks yang belum diterjemahkan membuat build gagal. */
export type Content = {
  lang: Lang;
  langName: string;
  seo: Record<Page, { title: string; description: string }>;
  ui: Record<
    | 'skip'
    | 'menu'
    | 'nav'
    | 'close'
    | 'language'
    | 'services'
    | 'about'
    | 'testimonials'
    | 'contact'
    | 'cta'
    | 'request'
    | 'home'
    | 'optional'
    | 'moreInfo'
    | 'scope'
    | 'goods'
    | 'required'
    | 'prev'
    | 'next'
    | 'all'
    | 'general',
    string
  >;
  footer: { services: string; tagline: string; giveTestimonial: string };
  hero: { title: string; lead: string; seeServices: string; swipeHint: string; dragHint: string };
  statement: { text: string; body: string; link: string };
  facts: {
    area: string;
    areaName: string;
    officeLabel: string;
    year: string;
    yearNote: string;
    hours: string;
    weekShort: string[];
    weekdays: string[];
    open: string;
    /** Memuat {day}. */
    closed: string;
  };
  process: {
    title: string;
    sub: string;
    steps: Step[];
    chat: string[];
    review: Sheet;
    quote: Sheet & { totalLabel: string; total: string };
    handover: { title: string; checks: string[]; client: string; team: string; stamp: string };
  };
  testimonials: { title: string; sub: string; seeAll: string; give: string; items: Testimonial[] };
  faq: {
    title: string;
    serviceTitle: string;
    sub: string;
    seeService: string;
    items: { topic: Topic; q: string; a: string }[];
    ask: Record<
      | 'title'
      | 'text'
      | 'topic'
      | 'label'
      | 'placeholder'
      | 'submit'
      | 'error'
      | 'greeting'
      | 'messageTopic'
      | 'messageQuestion',
      string
    >;
  };
  inquiry: {
    title: string;
    text: string;
    division: string;
    name: string;
    company: string;
    need: string;
    needHint: string;
    preview: string;
    submit: string;
    privacy: string;
    errors: { division: string; name: string; need: string };
    message: { greeting: string; division: string; name: string; company: string; need: string };
  };
  divisions: Record<Division, DivisionContent>;
  service: Record<
    | 'hint'
    | 'overview'
    | 'jump'
    | 'jobs'
    | 'make'
    | 'prepare'
    | 'consult'
    | 'prepTitle'
    | 'prepText'
    /** Memuat {n} dan {total}. */
    | 'ready'
    | 'toForm',
    string
  >;
  aboutPage: {
    title: string;
    lead: string;
    historyTitle: string;
    history: { year: string; title: string; text: string }[];
    principlesTitle: string;
    principles: Step[];
    divisionsTitle: string;
    companyTitle: string;
    officeTitle: string;
    openMap: string;
    zoomIn: string;
    zoomOut: string;
  };
  testimonialPage: {
    title: string;
    lead: string;
    formTitle: string;
    formLead: string;
    role: string;
    job: string;
    text: string;
    textHint: string;
    consent: string;
    preview: string;
    placeholder: string;
    submit: string;
    errors: { text: string; consent: string };
    stepsTitle: string;
    steps: Step[];
    greeting: string;
    sent: string;
    sentNote: string;
  };
};
