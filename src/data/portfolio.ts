export interface Skill {
  name: string;
  category: string;
  domain: 'Software' | 'Cybersecurity' | 'Automation';
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tech: string[];
  tier: string;
  link?: string;
  repo?: string;
  /** Optional static screenshot. If omitted but `link` is set, a live screenshot is fetched. */
  image?: string;
  /** Optional gallery of screenshots. When present, the card preview is clickable and opens a lightbox. */
  images?: string[];
  /** What I automated on it, as [name, what it does]. Shown on the project's detail page. */
  automations?: [string, string][];
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  description: string;
  tools: string[];
  active: boolean;
}

export interface Achievement {
  title: string;
  year: string;
  description: string;
}

export interface Certificate {
  name: string;
  issuer: string;
  /** ISO dates, as Credly reports them */
  issued: string;
  expires?: string;
  image: string;
  url: string;
  skills: string[];
}

export const CERTIFICATES: Certificate[] = [
  {
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issued: '2026-11-27',
    expires: '2029-11-27',
    image: '/certs/aws-cloud-practitioner.png',
    url: 'https://www.credly.com/badges/ecd9f57a-ed42-4e89-aede-707351af50ca',
    skills: ['AWS Cloud', 'Cloud Computing', 'Cloud Services'],
  },
  {
    name: 'AWS Certified AI Practitioner',
    issuer: 'Amazon Web Services',
    issued: '2026-09-29',
    expires: '2029-09-29',
    image: '/certs/aws-ai-practitioner.png',
    url: 'https://www.credly.com/badges/7a114ce4-0947-42e1-aee1-053fccf760fd',
    skills: ['Generative AI', 'Foundation Models', 'Machine Learning'],
  },
];

export const NAV_ITEMS = [
  'About',
  'Experience',
  'Projects',
  'Skills',
  'Achievements',
  'Contact',
] as const;

// Grouped by domain, then category. No proficiency levels on purpose.
const skills = (domain: Skill['domain'], category: string, names: string[]): Skill[] =>
  names.map((name) => ({ name, category, domain }));

export const SKILLS: Skill[] = [
  ...skills('Software', 'Languages', ['JavaScript', 'TypeScript', 'Python', 'PHP']),
  ...skills('Software', 'Frontend', ['React', 'Next.js', 'React Native (Expo)', 'Vue.js', 'Tailwind CSS']),
  ...skills('Software', 'Backend', ['Node.js', 'NestJS', 'Express', 'FastAPI', 'Laravel']),
  ...skills('Software', 'Databases', ['PostgreSQL', 'Supabase', 'MongoDB', 'Redis', 'SQLite']),
  ...skills('Software', 'Tooling', ['Git', 'Vercel', 'Docker', 'Stripe', 'Twilio', 'Selenium', 'Robot Framework']),
  ...skills('Software', 'AI', ['Claude Code', 'ChatGPT', 'Gemini']),
  ...skills('Cybersecurity', 'SIEM', ['Splunk', 'Microsoft Sentinel', 'KQL', 'Log analysis']),
  ...skills('Cybersecurity', 'Endpoint (EDR)', ['Microsoft Defender', 'CrowdStrike']),
  ...skills('Cybersecurity', 'Operations', ['Alert triage', 'Threat detection', 'Incident response']),
  ...skills('Cybersecurity', 'Identity & access', ['SailPoint IAM', 'Access provisioning', 'RBAC', 'MFA']),
  ...skills('Cybersecurity', 'Offensive', ['Red teaming', 'Vulnerability assessment']),
  ...skills('Cybersecurity', 'Automation', ['Python scripting', 'SailPoint transformation scripts']),
  ...skills('Cybersecurity', 'Cloud', ['AWS Cloud', 'AWS AI/ML']),
  // only tools my automations on Stackap, Full Loop CRM and Moodap actually use
  ...skills('Automation', 'Scheduling', ['Cron jobs', 'GitHub Actions', 'systemd timers', 'Cloudflare Workers']),
  ...skills('Automation', 'Data pipelines', ['ETL pipelines', 'Google Maps API', 'Foursquare API', 'NYC Open Data']),
  ...skills('Automation', 'AI automation', ['Claude API', 'AI review tagging', 'AI voice calls (Telnyx)']),
  ...skills('Automation', 'Alerts & messaging', ['Telegram bots', 'Resend email', 'Telnyx SMS']),
  ...skills('Automation', 'Workflows', ['Stripe webhooks', 'CI/CD deploys', 'Health checks', 'Spam filtering']),
];

export const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Buudl',
    description:
      'As Software Engineer Leader, architected a second-hand fashion marketplace built for buying and selling pre-loved clothing. Cross-platform, real-time, production-scale.',
    tech: ['Next.js', 'Laravel', 'React Native', 'Tailwind'],
    tier: 'Featured',
  },
  {
    id: '2',
    title: 'ERP Cerventech',
    description:
      'Enterprise ERP system with Row Level Security, real-time inventory management, and secure multi-role access control for complex business workflows.',
    tech: ['Next.js', 'Supabase', 'PostgreSQL', 'Tailwind'],
    tier: 'Featured',
    link: 'https://erp.cerventech.com/',
    repo: 'https://github.com/Miraku17/CervenOTManagement',
  },
  {
    id: '15',
    title: 'SIEM Platform',
    description:
      'A lightweight SIEM. Web apps send security events over a REST API; it normalizes and stores them, runs per-application detection rules, raises alerts, and gives analysts a SOC dashboard to investigate. Role-based access and hashed API keys.',
    tech: ['NestJS', 'Next.js', 'PostgreSQL', 'Prisma', 'Redis'],
    tier: 'Personal',
    repo: 'https://github.com/Miraku17/siem',
  },
  {
    id: '16',
    title: 'Stackap',
    description:
      'Core developer on an AI cloud host run from the terminal. A coding agent puts an app online with its database, login, files and domain through an API and CLI, and risky steps wait for a human to approve them.',
    tech: ['TypeScript', 'Node.js', 'Fastify', 'PostgreSQL'],
    tier: 'Client',
    link: 'https://stackap.com',
    automations: [
      ['abuse auto-stop', 'Every 15 minutes it scans hosted apps for proxies, tunnels and crypto miners and stops clear cases on free plans. Sign-up refuses throwaway emails.'],
      ['alerts and status', 'Owners get an alert when their app breaks and a reminder if it stays down, plus a daily health report. The public status page updates itself.'],
      ['outside uptime watch', 'A Cloudflare job checks every site each minute from outside the server, so DOWN and RECOVERED alerts still arrive if the whole server dies.'],
      ['warm-up and restarts', 'Each new version pre-loads its 40 busiest pages before visitors arrive, and scheduled restarts keep long-running apps healthy with no downtime.'],
      ['build queue and cleanup', 'Small projects get a fast lane, outdated builds are skipped, failed builds retry, and old builds and images clear themselves out.'],
    ],
  },
  {
    id: '17',
    title: 'Full Loop CRM',
    description:
      'CRM and business automation platform for service businesses: the app, each business\'s website and its SEO in one. I took over development in November 2026, working on alert reliability, CI, database security and new features.',
    tech: ['Next.js', 'Supabase', 'Stripe', 'Resend'],
    tier: 'Client',
    link: 'https://www.fullloopcrm.com',
    automations: [
      ['sign-up to live', 'A business pays through Stripe, its account sets itself up, and it goes live when the owner finishes onboarding. Owners get reminders on day 2 and 5, and the team gets an alert on day 7.'],
      ['business phone numbers', 'Every new business gets a toll-free number bought and connected. A check every 6 hours turns texting on once carriers approve it.'],
      ['spam and opt-outs', 'Bot leads and job applications are set aside before anyone sees them, and "stop texting me" replies unsubscribe the client and tell the owner.'],
      ['payouts', 'Weekly pay goes out on schedule, and a check every 15 minutes catches transfers the bank rejected and alerts admins.'],
      ['reference checks', "A daily job emails each job applicant's references and sends up to 3 reminders."],
      ['health checks', 'An hourly system check tests file uploads and raises an alert when leads or job applications stop coming in.'],
      ['SEO jobs', 'Fixed the daily SEO jobs: the indexing check finishes, missing sitemaps go to Google on their own, and the weekly AI suggestions survive a bad reply.'],
      ['release pipeline', 'Every release on main deploys itself, and the new version only goes live if its build and health check pass.'],
    ],
  },
  {
    id: '18',
    title: 'Moodap',
    description:
      'Main developer of a mood-based guide to NYC. A short quiz matches people to real Manhattan bars, restaurants, cafes and activities through a scoring engine built on review-derived tags.',
    tech: ['Next.js', 'TypeScript', 'Supabase', 'Stripe'],
    tier: 'Client',
    link: 'https://www.moodap.com',
    automations: [
      ['Zeus data pipeline', 'Zeus pulls venue data from Google Maps, venue websites, NYC Open Data, liquor licenses and Foursquare, removes junk and duplicates, and publishes the checked changes.'],
      ['AI vibe tags', "An AI model reads each venue's reviews and tags its vibe for the quiz, keeping a tag only if it quotes a review word for word."],
      ['self-grading rules', 'Rules approve safe data fixes and close venues when two sources agree. A weekly job grades each rule and pauses any that is right under 95% of the time.'],
      ['venue outreach', 'Emails venue owners in small batches on weekday mornings, and an AI voice assistant calls the ones that have not replied in 48 hours.'],
      ['user emails and SEO', 'A weekly community email, a check-in the morning after a quiz night, split sitemaps, and a daily ping to search engines about changed pages.'],
    ],
  },
  {
    id: '19',
    title: 'NNN Realty',
    description:
      'Built the website and admin side for a net lease (NNN) investment brokerage. Staff run listings, leads, advisors and articles from the admin, and clock in and out on an employee time clock that tracks weekly hours. Improved SEO with canonical links, structured data, social previews and a live sitemap.',
    tech: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind'],
    tier: 'Client',
    link: 'https://nnn-realty.com',
  },
  {
    id: '20',
    title: '23 Square Enterprises',
    description:
      'Rebuilt the website of a Michigan paving and sealcoating company, moving it off WordPress. Improved its SEO with keyword-focused service pages, a sitemap, local business structured data, redirects from the old pages, and town pages built from the GPS data in job photos.',
    tech: ['Next.js', 'TypeScript', 'React', 'Vercel'],
    tier: 'Client',
    link: 'https://23squareenterprises.com',
  },
  {
    id: '3',
    title: 'PSI DEU TZ Service Pro',
    description:
      'Power systems operations platform with form management, detailed report generation, and admin dashboard with Role-Based Access Control.',
    tech: ['Next.js', 'Supabase', 'Vercel'],
    tier: 'Client',
    link: 'https://psideutzservicepro.com/',
    repo: 'https://github.com/Miraku17/PowerSystems',
  },
  {
    id: '4',
    title: 'UNO-R Permit System',
    description:
      'Automated exam permit system for UNO-R. Real-time payment status tracking, digital permit generation, and streamlined administrative workflows.',
    tech: ['Next.js', 'MongoDB', 'Node.js', 'Tailwind'],
    tier: 'Client',
    link: 'https://payco-uno-r.vercel.app/',
  },
  {
    id: '5',
    title: 'Courtify',
    description:
      'Venue booking system for tennis and pickleball courts. Intuitive scheduling interface streamlining court reservations.',
    tech: ['Next.js', 'Supabase', 'Vercel'],
    tier: 'Personal',
    link: 'https://courtify.online/',
    repo: 'https://github.com/Miraku17/Courtly',
  },
  {
    id: '6',
    title: 'Doodle Museum',
    description:
      'Interactive canvas where users create doodles and vote on favorites. Persistent profile system and real-time community gallery.',
    tech: ['Next.js', 'Supabase', 'Canvas API'],
    tier: 'Personal',
    link: 'https://doodle-museum.vercel.app/',
    repo: 'https://github.com/Miraku17/Doodle-Museum',
  },
  {
    id: '7',
    title: 'SerbisYOU',
    description:
      'Home service booking platform revolutionizing local service connections via mobile. Real-time geolocation and service matching.',
    tech: ['React Native', 'Firebase', 'Google Maps API'],
    tier: 'Personal',
  },
  {
    id: '8',
    title: 'IDAS',
    description:
      'Attendance tracking system built with React Native. High-performance local storage with SQLite and streamlined state management via Zustand.',
    tech: ['React Native', 'Expo', 'SQLite', 'Zustand'],
    tier: 'Personal',
    repo: 'https://github.com/Miraku17/IDAS',
  },
  {
    id: '9',
    title: 'Velocity Pickleball Cebu',
    description:
      'Website for Velocity Pickleball Cebu showcasing their facility, court bookings, and community events.',
    tech: ['Next.js', 'Tailwind', 'Vercel'],
    tier: 'Client',
    link: 'https://velocitypickleballcebu.com/',
    repo: 'https://github.com/Miraku17/velocity-hub',
  },
  {
    id: '10',
    title: 'Bedrock 360 Accounting',
    description:
      'Cloud-based accounting software for streamlined bookkeeping, financial reporting, and business finance management.',
    tech: ['Next.js', 'Supabase', 'Vercel'],
    tier: 'Client',
    link: 'https://www.bedrock360accounting.com/',
    repo: 'https://github.com/Miraku17/bedrock-360',
  },
  {
    id: '11',
    title: 'Hyperliquid Trading Bot',
    description:
      'AI-powered automated trading bot for the Hyperliquid exchange. Executes algorithmic strategies with real-time market data and risk management.',
    tech: ['Python', 'Hyperliquid API', 'AI'],
    tier: 'Personal',
    repo: 'https://github.com/Miraku17/hyperliquid-trading-bot',
  },
  {
    id: '12',
    title: 'ETH Dashboard',
    description:
      'Ethereum analytics dashboard for tracking wallet activity, token balances, and on-chain data with real-time market insights.',
    tech: ['Next.js', 'Ethers.js', 'Tailwind'],
    tier: 'Personal',
    repo: 'https://github.com/Miraku17/eth-dashboard',
  },
  {
    id: '13',
    title: 'ClipNET',
    description:
      'Clip management platform and source of truth for clip approvals, upload readiness, and queue state. Features an ML scoring service that ranks clips and a shared Discord bot (ClipBOT) that posts approved clips on a schedule.',
    tech: ['Next.js', 'FastAPI', 'PostgreSQL', 'Gemini'],
    tier: 'Personal',
    link: 'https://clipnet.ai/',
  },
  {
    id: '14',
    title: 'GestureBee',
    description:
      'Real-time sign language recognition system using computer vision and deep learning. Trained with TensorFlow and Keras to reach 98.6% accuracy in gesture classification, with a Flask + Socket.IO backend streaming live hand tracking to a React frontend for accessible sign language communication.',
    tech: ['React', 'TensorFlow', 'Keras', 'Flask', 'Socket.IO', 'Python'],
    tier: 'Personal',
    repo: 'https://github.com/Rhixin/GesturbeeCamera',
    image: '/images/gesturebee/1.webp',
    images: [
      '/images/gesturebee/1.webp',
      '/images/gesturebee/2.webp',
      '/images/gesturebee/3.webp',
    ],
  },
];

export const EXPERIENCE: Experience[] = [
  {
    role: 'SOC Analyst',
    company: 'EY GDS Philippines',
    period: '2025 — Present',
    description:
      'Monitoring and analyzing security events across client environments, triaging alerts, and responding to potential threats to maintain a strong security posture.',
    tools: ['SIEM', 'Threat Detection', 'Incident Response', 'Log Analysis'],
    active: true,
  },
  {
    role: 'IAM Cybersecurity Consultant',
    company: 'EY GDS Philippines',
    period: '2025 — Present',
    description:
      'Specializing in Identity and Access Management cybersecurity solutions, ensuring secure access governance across enterprise environments.',
    tools: ['IAM', 'SailPoint', 'Security Audits', 'Consulting'],
    active: true,
  },
  {
    role: 'Freelance Software Developer',
    company: 'Self-Employed',
    period: '2025 — Present',
    description:
      'Building and delivering full-stack web applications for clients end-to-end — from requirements gathering to production deployment.',
    tools: ['Next.js', 'Supabase', 'Tailwind', 'Vercel'],
    active: true,
  },
  {
    role: 'Junior Full Stack Developer',
    company: 'Wonita (Buudl)',
    period: 'Jul 2024 — Dec 2024',
    description:
      'Developed core marketplace features, implemented real-time search, and built cross-platform mobile applications for a fashion resale startup.',
    tools: ['Next.js', 'React Native', 'Laravel'],
    active: false,
  },
  {
    role: 'Software Developer Intern',
    company: 'Advanced World Solutions',
    period: 'Mar 2024 — Jun 2024',
    description:
      'Created Python GUI applications and automation scripts using Robot Framework and Selenium for enterprise workflow automation.',
    tools: ['Python', 'Robot Framework', 'Selenium'],
    active: false,
  },
  {
    role: 'Full Stack Developer',
    company: 'Freelance',
    period: '2020 — 2024',
    description:
      'Delivered art commission platforms, exam permit systems, and various client projects across 4 years of independent consulting.',
    tools: ['Vue.js', 'Next.js', 'MongoDB'],
    active: false,
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    title: 'Cum Laude',
    year: '2024',
    description:
      'Graduated with high honors in BS Computer Engineering, demonstrating sustained academic excellence.',
  },
  {
    title: 'Big 4 Placement',
    year: '2025',
    description:
      "Secured dual roles at EY GDS Philippines — one of the world's Big 4 professional services firms.",
  },
  {
    title: 'Dual-Track Career',
    year: '2025',
    description:
      'Operating simultaneously as a full-stack developer and cybersecurity professional — a rare technical breadth.',
  },
];

// Detection rules from the SIEM Platform repo (github.com/Miraku17/siem). The terminal shows each rule's
// source straight from GitHub, so keep `file` in step with apps/api/src/detection/rules/ on main.
export interface Detection {
  id: string;
  file: string;
  title: string;
  severity: string;
  logic: string;
}

export const SIEM_RULES_PATH = 'Miraku17/siem/main/apps/api/src/detection/rules';

export const DETECTIONS: Detection[] = [
  { id: 'auth.brute_force', file: 'brute-force.rule.ts', title: 'Credential stuffing / brute force', severity: 'MEDIUM / CRITICAL', logic: '5 failed logins from one IP within 60 seconds, or 50 within 5 minutes' },
  { id: 'auth.brute_force_success', file: 'brute-force-success.rule.ts', title: 'Successful login after brute force', severity: 'CRITICAL', logic: 'A successful login after 5+ failures from the same IP within 10 minutes' },
  { id: 'auth.mfa_fatigue', file: 'mfa-fatigue.rule.ts', title: 'Possible MFA fatigue', severity: 'HIGH', logic: '5+ failed MFA attempts for one user within 10 minutes' },
  { id: 'auth.takeover_chain', file: 'takeover-chain.rule.ts', title: 'Account takeover chain', severity: 'CRITICAL', logic: 'A password reset, then a login from an IP the account has never used' },
  { id: 'auth.mfa_reset_takeover', file: 'mfa-reset-takeover.rule.ts', title: 'Login after admin MFA reset', severity: 'CRITICAL', logic: "An admin resets a user's MFA, then that account signs in" },
  { id: 'auth.new_country', file: 'new-country.rule.ts', title: 'Login from a new country', severity: 'HIGH', logic: 'A login from a country this user has never signed in from' },
  { id: 'auth.new_ip', file: 'new-ip.rule.ts', title: 'Login from a new IP', severity: 'MEDIUM', logic: 'A successful login from an IP this account has never used' },
  { id: 'authz.privilege_escalation', file: 'privilege-escalation.rule.ts', title: 'Privilege escalation to admin', severity: 'HIGH', logic: 'Someone was promoted to admin' },
  { id: 'authz.admin_mfa_reset', file: 'admin-mfa-reset.rule.ts', title: "Admin reset a user's MFA", severity: 'MEDIUM', logic: "An admin wiped another user's MFA" },
  { id: 'authz.mass_user_removal', file: 'mass-user-removal.rule.ts', title: 'Bulk user removal', severity: 'HIGH', logic: 'One actor removed 3+ members within 10 minutes' },
  { id: 'data.mass_export', file: 'mass-export.rule.ts', title: 'Possible data exfiltration', severity: 'HIGH', logic: 'One actor exported 5+ reports within 10 minutes' },
  { id: 'intel.malicious_ip', file: 'malicious-ip.rule.ts', title: 'Event from a known-malicious IP', severity: 'HIGH / CRITICAL', logic: 'The source IP is on a threat-intel blocklist or has an AbuseIPDB score of 50+' },
  { id: 'health.source_silent', file: 'silent-source.rule.ts', title: 'Log source gone silent', severity: 'MEDIUM', logic: 'A connected app has sent no events for 4 days (checked hourly)' },
];
