export const SITE_NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/team', label: 'Our team' },
  { href: '/platform', label: 'Platform' },
  { href: '/labs', label: 'GMIT Labs' },
  { href: '/hackathon', label: 'Hackathon' },
  { href: '/partners', label: 'Partners' },
] as const;

export const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/ujinvest' },
  { label: 'Instagram', href: 'https://www.instagram.com/ujinvestsociety/' },
  { label: 'Linktree', href: 'https://linktr.ee/ujinvestsociety' },
] as const;

export const EXECUTIVE_TEAM = [
  { name: 'Craig L. Tapeni', role: 'President', portfolio: 'Executive Committee' },
  { name: 'Ariel Lukumbi', role: 'Vice President', portfolio: 'Executive Committee' },
  { name: 'Masebole Paul Mamabolo', role: 'Secretary-General', portfolio: 'Executive Committee' },
  { name: 'Itumeleng Mphela', role: 'Treasurer', portfolio: 'Executive Committee' },
  { name: 'Jabulani Ntuli', role: 'Portfolio Manager', portfolio: 'Global Markets' },
  { name: 'Edith Faro', role: 'Marketing Director', portfolio: 'Marketing' },
  { name: 'Anele Mthembu', role: 'Corporate Relations Officer', portfolio: 'Corporate Relations' },
  { name: 'Pedra Lukusa', role: 'Editor-in-Chief', portfolio: 'Editorial' },
] as const;

export const PLATFORM_AREAS = [
  {
    number: '01',
    title: 'Trading terminal',
    summary: 'A member platform for market dashboards, watchlists, company research and portfolio work across global and local markets.',
    status: 'In use by members',
  },
  {
    number: '02',
    title: 'Research vault',
    summary: 'A home for investment research and committee knowledge, with access governed by the society.',
    status: 'Developing',
  },
  {
    number: '03',
    title: 'AI and data tools',
    summary: 'Experiments that help members explore market information, quantitative methods and responsible automation.',
    status: 'Exploration',
  },
  {
    number: '04',
    title: 'Finance Futures',
    summary: 'A proposed student hackathon connecting portfolio construction, AI, market risk and optional blockchain work.',
    status: 'Proposed for 2027',
  },
] as const;

export const HACKATHON_TRACKS = [
  'Investment management and portfolio construction',
  'Algorithmic and AI/ML-powered investing',
  'Market and quantitative risk management',
  'Blockchain and decentralised finance (optional)',
] as const;

export const PARTNERS = [
  { name: 'Roostoo', note: 'Confirmed platform partner in the programme documents.' },
  { name: 'UJ Hackathon', note: 'Event infrastructure partner.' },
  { name: 'UJ Technology Transfer Office', note: 'Proposed innovation and IP partner; agreement not yet signed.' },
  { name: 'Business Partners Limited', note: 'Proposed headline AI partner; discussions are not represented as a signed partnership.' },
  { name: 'Team One Africa and Avalanche Academy', note: 'Proposed blockchain learning and mentor contributors.' },
] as const;
