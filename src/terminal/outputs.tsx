import React, { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS, CERTIFICATES, DETECTIONS, EXPERIENCE, PROJECTS, SIEM_RULES_PATH, SKILLS } from '../data/portfolio';
import { fmtDate, slug } from '../lib/format';
import { SPLASH_MS } from './context';
import { Ext, Rule, Run } from './ui';

const BANNER = String.raw`
███████╗██████╗ ██╗   ██╗
╚══███╔╝██╔══██╗██║   ██║
  ███╔╝ ██████╔╝██║   ██║
 ███╔╝  ██╔══██╗╚██╗ ██╔╝
███████╗██║  ██║ ╚████╔╝
╚══════╝╚═╝  ╚═╝  ╚═══╝`;

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const manilaNow = () => new Date().toLocaleString('en-GB', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'medium' });

/* ---------- outputs ---------- */

export const Help: React.FC<{ entries: [string, { usage?: string; desc: string }][] }> = ({ entries }) => (
  <div>
    <div className="grid max-w-[680px] gap-x-6 sm:grid-cols-[230px_1fr]">
      {entries.map(([name, c]) => (
          <React.Fragment key={name}>
            <span className="mt-1 sm:mt-0">
              <Run cmd={name}>{c.usage ?? name}</Run>
            </span>
            <span className="opacity-75">{c.desc}</span>
          </React.Fragment>
      ))}
    </div>
    <p className="mt-3 opacity-75">
      Also try <Run cmd="nmap" />, <Run cmd="hack" /> or <Run cmd="sudo hire-me" />. Tab completes, the arrow keys walk
      your history.
    </p>
  </div>
);

export const Whoami: React.FC = () => (
  <div>
    <p className="text-white">Zian Rinzler Valles</p>
    <p>SOC Analyst and IAM Cybersecurity Consultant at EY GDS Philippines. Full-stack developer on the side.</p>
    <p className="mt-2 max-w-[72ch] opacity-80">
      By day I monitor client environments in Splunk, Sentinel and Defender: triaging alerts, hunting through logs and
      responding to incidents, plus SailPoint identity work. Outside of it I build production web and mobile apps end to
      end, from ERP systems to a SIEM of my own.
    </p>
  </div>
);

const FACTS: [string, string][] = [
  ['Role', 'SOC Analyst, IAM Consultant at EY GDS'],
  ['Also', 'Full-stack developer, freelance'],
  ['Location', 'Cebu, Philippines (UTC+8)'],
  ['Uptime', '5+ years building software'],
  ['Security', 'Splunk, Sentinel, KQL, Defender, CrowdStrike, SailPoint'],
  ['Software', 'Next.js, React Native, NestJS, Python'],
  ['Certs', CERTIFICATES.map((c) => c.name.replace('AWS Certified ', 'AWS ')).join(', ')],
  ['Projects', `${PROJECTS.length} built`],
];

const Facts: React.FC<{ rows: [string, string][] }> = ({ rows }) => (
  <>
    {rows.map(([k, v]) => (
      <React.Fragment key={k}>
        <dt className="text-white">{k}</dt>
        <dd>{v}</dd>
      </React.Fragment>
    ))}
  </>
);

/* ---------- ssh login ---------- */

const ROWS = BANNER.slice(1).split('\n');
const WIDTH = Math.max(...ROWS.map((r) => r.length));
const GLYPHS = '░▒▓█<>/\\#%01';
const BAR = 28;
const TASKS = [
  'mounting /home/zian',
  'starting siem-forwarder (Splunk, Sentinel)',
  'starting edr-agent (Defender, CrowdStrike)',
  `loading ${CERTIFICATES.length} AWS certifications`,
  `loading ${PROJECTS.length} projects`,
];

/** The big ZRV login banner: a scramble band sweeps across it while the session loads. */
export const Splash: React.FC<{ skip: React.RefObject<boolean>; instant?: boolean }> = ({ skip, instant }) => {
  const [t, setT] = useState(() => (instant || still() ? 1 : 0));
  const [art, setArt] = useState(() => (instant || still() ? ROWS.join('\n') : ''));
  useEffect(() => {
    if (instant || still()) return;
    const start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const p = skip.current ? 1 : Math.min(1, (now - start) / SPLASH_MS);
      const edge = Math.min(1, p / 0.6) * (WIDTH + 6); // the logo is drawn in the first 60%, the bar keeps going
      setArt(
        ROWS.map((r) =>
          [...r]
            .map((ch, c) => (ch === ' ' || c >= edge ? ' ' : c < edge - 6 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join(''),
        ).join('\n'),
      );
      setT(p);
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [skip, instant]);
  const filled = Math.round(t * BAR);
  return (
    <div className="my-4">
      <pre
        role="img"
        aria-label="ZRV"
        className="min-h-[6em] text-[min(5.4vw,46px)] leading-none [text-shadow:0_0_18px_color-mix(in_srgb,var(--ph)_60%,transparent)]"
      >
        {art}
      </pre>
      <p className="mt-5 flex flex-wrap gap-x-3" aria-hidden="true">
        <span className="whitespace-nowrap">
          [{'█'.repeat(filled)}
          <span className="opacity-25">{'░'.repeat(BAR - filled)}</span>]
        </span>
        <span className="text-white">{t >= 1 ? 'session ready' : TASKS[Math.min(TASKS.length - 1, Math.floor(t * TASKS.length))]}</span>
      </p>
    </div>
  );
};

/** Message of the day, printed once the session is up. */
/**
 * "You are visitor #N": one hit per browser session on a free public counter (abacus.jasoncameron.dev).
 * shortcut: anyone can bump a public counter and it lives on someone else's server; move it to Vercel KV if that matters.
 */
const Visitor: React.FC = () => {
  const [n, setN] = useState(() => sessionStorage.getItem('zrv-visitor'));
  useEffect(() => {
    if (n) return;
    // dev builds only read, so local reloads don't count
    fetch(`https://abacus.jasoncameron.dev/${import.meta.env.PROD ? 'hit' : 'get'}/zrv-five/visits`)
      .then((r) => r.json())
      .then(({ value }) => {
        if (typeof value !== 'number') return;
        const v = value.toLocaleString('en-US');
        sessionStorage.setItem('zrv-visitor', v);
        setN(v);
      })
      .catch(() => {}); // counter down: just leave the line out
  }, [n]);
  return n ? <p className="opacity-60">You are visitor #{n}.</p> : null;
};

export const Motd: React.FC = () => (
  <div>
    <p className="text-white">Welcome to ZRV-OS 2.6 LTS (GNU/Linux 6.8.0-soc x86_64)</p>
    <p className="mt-3 text-white">Zian Rinzler Valles</p>
    <p>SOC Analyst and IAM Consultant at EY GDS. Full-stack developer on the side.</p>
    <dl className="mt-3 grid grid-cols-[92px_1fr] gap-x-3">
      <Facts rows={FACTS.slice(2)} />
    </dl>
    <p className="mt-3 opacity-60">Last login: {manilaNow()} from 127.0.0.1</p>
    <Visitor />
    <p className="opacity-75">
      Type <Run cmd="help" /> to look around, or pick a window in the bar below.
    </p>
  </div>
);

export const Neofetch: React.FC = () => (
  <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
    <pre className="text-[0.6rem] leading-[1.05] sm:text-[0.85rem]" aria-label="ZRV">
      {BANNER}
    </pre>
    <dl className="grid grid-cols-[92px_1fr] gap-x-3">
      <dt className="col-span-2 text-white">zian@soc</dt>
      <dd className="col-span-2 opacity-50">--------</dd>
      <Facts rows={FACTS} />
      <dd className="col-span-2 mt-2 flex">
        {['#000', '#ff5f56', '#39ff7a', '#ffb000', '#7cc4ff', '#c4b5fd', '#67e8f9', '#fff'].map((c) => (
          <span key={c} className="h-4 w-6" style={{ background: c }} />
        ))}
      </dd>
    </dl>
  </div>
);

export const Experience: React.FC = () => (
  <div className="space-y-4">
    {EXPERIENCE.map((x) => (
      <div key={x.role + x.company} className="sm:grid sm:grid-cols-[100px_180px_1fr] sm:gap-x-3">
        <span className={x.active ? 'text-white' : 'opacity-50'}>[{x.active ? 'ACTIVE' : 'ARCHIVED'}]</span>
        <span className="opacity-80">{x.period}</span>
        <span>
          <span className="text-white">{x.role}</span> @ {x.company}
        </span>
        <p className="max-w-[78ch] opacity-75 sm:col-start-3">{x.description}</p>
        <p className="text-[0.8rem] opacity-55 sm:col-start-3">{x.tools.join(' / ')}</p>
      </div>
    ))}
  </div>
);

export const Projects: React.FC = () => (
  <div>
    <p className="opacity-60">total {PROJECTS.length}. Select one for the details.</p>
    {PROJECTS.map((p) => (
      <div key={p.id} className="mt-1.5 grid gap-x-4 sm:grid-cols-[250px_90px_1fr]">
        <span>
          <Run cmd={`project ${slug(p.title)}`}>{slug(p.title)}/</Run>
        </span>
        <span className="opacity-55">{p.tier.toLowerCase()}</span>
        <span className="opacity-80">{p.tech.join(', ')}</span>
      </div>
    ))}
  </div>
);

export const ProjectDetail: React.FC<{ name: string }> = ({ name }) => {
  const p = PROJECTS.find((x) => slug(x.title) === name) ?? (name ? PROJECTS.find((x) => slug(x.title).startsWith(name)) : undefined);
  if (!p)
    return (
      <div>
        {name && <p>project: {name}: no such project</p>}
        <p className="opacity-70">usage: project &lt;name&gt;. Pick one:</p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {PROJECTS.map((x) => (
            <Run key={x.id} cmd={`project ${slug(x.title)}`}>
              {slug(x.title)}
            </Run>
          ))}
        </div>
      </div>
    );
  return (
    <div className="max-w-[100ch]">
      <p className="text-white">
        {p.title} <span className="opacity-60">[{p.tier.toLowerCase()}]</span>
      </p>
      <p className="mt-1 opacity-85">{p.description}</p>
      <p className="mt-2">
        <span className="opacity-55">stack </span>
        {p.tech.join(', ')}
      </p>
      {(p.link || p.repo) && (
        <p className="mt-1 flex gap-5">
          {p.link && <Ext href={p.link}>live site</Ext>}
          {p.repo && <Ext href={p.repo}>source</Ext>}
        </p>
      )}
      {p.repo?.endsWith('/siem') && (
        <p className="mt-1">
          Read its detection rules: <Run cmd="detections" />
        </p>
      )}
      {p.automations && (
        <div className="mt-3">
          <Rule>what I automated</Rule>
          <div className="mt-2 grid gap-x-4 gap-y-1.5 md:grid-cols-[200px_1fr]">
            {p.automations.map(([name, what]) => (
              <React.Fragment key={name}>
                <span className="mt-2 text-white md:mt-0">{name}</span>
                <span className="opacity-80">{what}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
      {p.images && (
        <div className="mt-3 flex flex-wrap gap-3">
          {p.images.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer">
              <img src={src} alt={`${p.title} screenshot`} className="h-32 border border-(--ph)/30 hover:border-(--ph)" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const DOMAINS = [
  { domain: 'Cybersecurity', title: 'Cybersecurity' },
  { domain: 'Software', title: 'Software engineering' },
  { domain: 'Automation', title: 'Automation' },
] as const;

export const Skills: React.FC<{ filter?: string }> = ({ filter = '' }) => {
  const want =
    filter.startsWith('sec') || filter.startsWith('cyber')
      ? 'Cybersecurity'
      : filter.startsWith('soft') || filter.startsWith('dev')
        ? 'Software'
        : filter.startsWith('auto')
          ? 'Automation'
          : null;
  return (
    <div className="space-y-4">
      {DOMAINS.filter((d) => !want || d.domain === want).map(({ domain, title }) => {
        const list = SKILLS.filter((s) => s.domain === domain);
        const cats = [...new Set(list.map((s) => s.category))];
        return (
          <div key={domain}>
            <Rule>{title}</Rule>
            <div className="mt-2 grid gap-y-1.5 sm:grid-cols-[170px_1fr]">
              {cats.map((cat) => (
                <React.Fragment key={cat}>
                  <span className="mt-2 opacity-60 sm:mt-0">{cat.toLowerCase()}</span>
                  <span className="flex flex-wrap gap-x-5 text-white">
                    {list.filter((s) => s.category === cat).map((s) => (
                      <span key={s.name}>{s.name}</span>
                    ))}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        );
      })}
      {!want && (
        <p className="opacity-70">
          Filter with <Run cmd="skills security" />, <Run cmd="skills software" /> or <Run cmd="skills automation" />.
        </p>
      )}
    </div>
  );
};

export const Certs: React.FC = () => (
  <div className="space-y-4">
    {CERTIFICATES.map((c) => (
      <a key={c.url} href={c.url} target="_blank" rel="noreferrer" className="group flex items-start gap-4 outline-none">
        <img src={c.image} alt="" className="w-16 opacity-80 grayscale transition group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:grayscale-0" />
        <span>
          <span className="block text-white">{c.name}</span>
          <span className="block opacity-70">
            issued {fmtDate(c.issued)}
            {c.expires && <>, valid until {fmtDate(c.expires)}</>}
          </span>
          <span className="text-white underline decoration-(--ph)/50 underline-offset-4 group-hover:bg-(--ph) group-hover:text-black group-focus-visible:bg-(--ph) group-focus-visible:text-black">
            verify on credly
          </span>
        </span>
      </a>
    ))}
    <p>
      <span className="opacity-60">full view </span>
      <a href="/certificates" className="text-white underline decoration-(--ph)/50 underline-offset-4 hover:bg-(--ph) hover:text-black">
        /certificates
      </a>
    </p>
  </div>
);

export const Achievements: React.FC = () => (
  <div className="space-y-2">
    {ACHIEVEMENTS.map((a) => (
      <p key={a.title} className="max-w-[78ch]">
        <span className="opacity-60">[{a.year}]</span> <span className="text-white">{a.title}</span>
        <span className="opacity-75">. {a.description}</span>
      </p>
    ))}
    <p className="opacity-75">
      <span className="opacity-80">[edu]</span> <span className="text-white">BS Computer Engineering</span>, University of San
      Carlos, Cebu
    </p>
  </div>
);

export const Contact: React.FC<{ granted?: boolean }> = ({ granted }) => (
  <div>
    {granted && <p className="text-white">[sudo] access granted. Here is how to reach me:</p>}
    <div className="grid max-w-[520px] grid-cols-[80px_1fr]">
      <span className="opacity-60">email</span>
      <Ext href="mailto:zhaztedv@gmail.com">zhaztedv@gmail.com</Ext>
      <span className="opacity-60">github</span>
      <Ext href="https://github.com/Miraku17">github.com/Miraku17</Ext>
    </div>
    <p className="mt-2 opacity-70">Email reaches me fastest.</p>
  </div>
);

const NMAP: [string, string][] = [
  ['22/tcp', 'splunk'],
  ['53/tcp', 'microsoft-sentinel'],
  ['88/tcp', 'kql'],
  ['135/tcp', 'microsoft-defender'],
  ['443/tcp', 'crowdstrike'],
  ['636/tcp', 'sailpoint-iam'],
  ['1337/tcp', 'incident-response'],
  ['3000/tcp', 'nextjs'],
  ['3001/tcp', 'nestjs'],
  ['5432/tcp', 'postgresql'],
  ['6379/tcp', 'redis'],
  ['8000/tcp', 'python'],
];

export const Nmap: React.FC = () => (
  <div>
    <p>Starting Nmap 7.95 at {manilaNow()}</p>
    <p>Nmap scan report for zian.soc (127.0.0.1)</p>
    <p className="opacity-70">Host is up (0.00042s latency).</p>
    <div className="mt-1 grid max-w-[440px] grid-cols-[110px_70px_1fr]">
      <span className="text-white">PORT</span>
      <span className="text-white">STATE</span>
      <span className="text-white">SERVICE</span>
      {NMAP.map(([port, svc]) => (
        <React.Fragment key={port}>
          <span>{port}</span>
          <span>open</span>
          <span>{svc}</span>
        </React.Fragment>
      ))}
    </div>
    <p className="mt-1">
      Nmap done: 1 host up, {NMAP.length} services open for hire. <Run cmd="contact" />
    </p>
  </div>
);

const HACK = [
  '[*] target acquired: zian.soc',
  '[*] scanning ports... 12 open',
  '[*] trying default credentials on sailpoint-iam...',
  '[*] escalating privileges...',
  '[!] alert raised in SIEM: suspicious activity from your session',
  '[!] analyst on duty: me. session logged and contained.',
  '[+] consolation prize: type contact',
];

export const Hack: React.FC = () => {
  const [n, setN] = useState(still() ? HACK.length : 0);
  useEffect(() => {
    if (n >= HACK.length) return;
    const id = setTimeout(() => setN(n + 1), n < 4 ? 420 : 700);
    return () => clearTimeout(id);
  }, [n]);
  return (
    <div>
      {HACK.slice(0, n).map((l) => (
        <p key={l} className={l.startsWith('[!]') ? 'text-[#ff5f56]' : l.startsWith('[+]') ? 'text-white' : ''}>
          {l}
        </p>
      ))}
    </div>
  );
};


export const Ls: React.FC<{ entries: [string, string][] }> = ({ entries }) => (
  <p className="flex flex-wrap gap-x-6">
    {entries.map(([f, c]) => (
      <Run key={f} cmd={c}>
        {f}
      </Run>
    ))}
  </p>
);

/* ---------- detections ---------- */

const sevColor = (sev: string) => (sev.includes('CRITICAL') ? 'text-[#ff5f56]' : sev.includes('HIGH') ? 'text-[#ffb000]' : '');

export const Detections: React.FC = () => (
  <div>
    <p className="max-w-[80ch] opacity-80">
      Detection rules from my <Run cmd="project siem-platform">SIEM Platform</Run>. Most run against every
      ingested event; one checks hourly that every source is still reporting. Each raises a deduplicated alert when
      it fires. Select a rule to read its code.
    </p>
    <div className="mt-3 grid gap-x-4 gap-y-1.5 md:grid-cols-[260px_150px_1fr]">
      {DETECTIONS.map((d) => (
        <React.Fragment key={d.id}>
          <span className="mt-2 md:mt-0">
            <Run cmd={`detections ${d.id}`}>{d.id}</Run>
          </span>
          <span className={sevColor(d.severity)}>{d.severity}</span>
          <span className="opacity-80">{d.logic}</span>
        </React.Fragment>
      ))}
    </div>
  </div>
);

/** The last year of GitHub contributions, live from a public mirror of the profile graph. */
export const Github: React.FC = () => {
  const [data, setData] = useState<{ total: number; days: { date: string; count: number; level: number }[] } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetch('https://github-contributions-api.jogruber.de/v4/Miraku17?y=last')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (typeof d?.total?.lastYear !== 'number' || !Array.isArray(d.contributions)) throw new Error('bad shape');
        if (live) setData({ total: d.total.lastYear, days: d.contributions });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  // the graph arrives after the shell has scrolled: bring it above the status bar, latest weeks first on phones
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
    el.scrollIntoView({ block: 'nearest' });
  }, [data]);
  const profile = <Ext href="https://github.com/Miraku17">github.com/Miraku17</Ext>;
  if (!data) return <p className="opacity-60">{failed ? <>Could not reach GitHub. See {profile}.</> : 'fetching...'}</p>;
  // columns are weeks starting Sunday, so pad the first column up to the first day's weekday
  const pad = new Date(data.days[0]?.date ?? 0).getUTCDay();
  const label = `${data.total.toLocaleString('en-US')} contributions in the last year`;
  return (
    <div>
      <p>
        <span className="text-white">{label}</span> on {profile}
      </p>
      <div ref={box} className="mt-2 scroll-mb-14 overflow-x-auto pb-1">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]" role="img" aria-label={label}>
          {Array.from({ length: pad }, (_, i) => (
            <span key={i} />
          ))}
          {data.days.map((d) => (
            <span
              key={d.date}
              title={`${d.count} on ${d.date}`}
              className="size-2.5 bg-(--ph)"
              style={{ opacity: [0.12, 0.35, 0.55, 0.8, 1][d.level] ?? 1 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const DetectionDetail: React.FC<{ name: string }> = ({ name }) => {
  const d = DETECTIONS.find((x) => x.id === name || x.id.split('.')[1] === name);
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!d) return;
    let live = true;
    fetch(`https://raw.githubusercontent.com/${SIEM_RULES_PATH}/${d.file}`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((t) => live && setSrc(t))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [d]);
  if (!d)
    return (
      <p>
        detections: {name}: no such rule. Try <Run cmd="detections" />.
      </p>
    );
  const gh = `https://github.com/${SIEM_RULES_PATH.replace('/main/', '/blob/main/')}/${d.file}`;
  return (
    <div className="max-w-[100ch]">
      <p className="text-white">
        {d.title} <span className={sevColor(d.severity)}>[{d.severity}]</span>
      </p>
      <p className="opacity-80">{d.logic}.</p>
      <p className="mt-2 opacity-60">
        $ cat rules/{d.file} <Ext href={gh}>view on github</Ext>
      </p>
      {src ? (
        <pre className="mt-2 overflow-x-auto border-l border-(--ph)/30 pl-4 text-[0.8rem] leading-snug text-white/85 [text-shadow:none]">
          {src.split('\n').map((line, i) => (
            <div key={i} className={/^\s*\/\//.test(line) ? 'text-(--ph)/70' : ''}>
              {line || ' '}
            </div>
          ))}
        </pre>
      ) : (
        <p className={`mt-2 opacity-60 ${failed ? '' : 'min-h-[70vh]'}`}>
          {failed ? 'Could not reach GitHub. Use the link above.' : 'fetching...'}
        </p>
      )}
    </div>
  );
};
