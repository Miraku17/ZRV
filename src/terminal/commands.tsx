import React from 'react';
import { DETECTIONS, PROJECTS } from '../data/portfolio';
import { slug } from '../lib/format';
import { THEMES, type Shell, type ThemeName } from './context';
import {
  Achievements,
  Certs,
  Contact,
  DetectionDetail,
  Detections,
  Experience,
  Github,
  Hack,
  Help,
  Ls,
  Neofetch,
  Nmap,
  ProjectDetail,
  Projects,
  Skills,
  Whoami,
} from './outputs';
import { Run } from './ui';

const manilaNow = () => new Date().toLocaleString('en-GB', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'medium' });

const LS: [string, string][] = [
  ['about.txt', 'whoami'],
  ['experience.log', 'experience'],
  ['projects/', 'projects'],
  ['skills/', 'skills'],
  ['certs/', 'certs'],
  ['achievements.txt', 'achievements'],
  ['contact.txt', 'contact'],
];

export const CLEAR = Symbol('clear');

interface Command {
  desc: string;
  usage?: string;
  hidden?: boolean;
  run: (args: string[], shell: Shell) => React.ReactNode | typeof CLEAR;
}

export const COMMANDS: Record<string, Command> = {
  help: {
    desc: 'list commands',
    run: () => <Help entries={Object.entries(COMMANDS).filter(([, c]) => !c.hidden)} />,
  },
  whoami: { desc: 'who I am', run: () => <Whoami /> },
  neofetch: { desc: 'the short version', run: () => <Neofetch /> },
  experience: { desc: 'work history', run: () => <Experience /> },
  projects: { desc: 'everything I have built', run: () => <Projects /> },
  project: { usage: 'project <name>', desc: 'one project in detail', run: (a) => <ProjectDetail name={slug(a.join(' '))} /> },
  github: { desc: 'a year of GitHub contributions', run: () => <Github /> },
  skills: { usage: 'skills [security|software|automation]', desc: 'what I work with', run: (a) => <Skills filter={a[0]?.toLowerCase()} /> },
  detections: {
    usage: 'detections [rule]',
    desc: 'detection rules I wrote, with code',
    run: (a) => (a[0] ? <DetectionDetail name={a[0].toLowerCase()} /> : <Detections />),
  },
  certs: { desc: 'verified certifications', run: () => <Certs /> },
  achievements: { desc: 'honors and education', run: () => <Achievements /> },
  contact: { desc: 'how to reach me', run: () => <Contact /> },
  theme: {
    usage: 'theme [green|amber|purple]',
    desc: 'change the screen color',
    run: (a, sh) => {
      const t = a[0]?.toLowerCase();
      if (t && t in THEMES) {
        sh.setTheme(t as ThemeName);
        return <p>theme set to {t}</p>;
      }
      return (
        <p>
          usage: theme{' '}
          {Object.keys(THEMES).map((n) => (
            <React.Fragment key={n}>
              <Run cmd={`theme ${n}`}>{n}</Run>{' '}
            </React.Fragment>
          ))}
        </p>
      );
    },
  },
  history: {
    desc: 'commands you have run',
    run: (_, sh) => (
      <ol>
        {sh.history.map((h, i) => (
          <li key={i}>
            <span className="inline-block w-10 opacity-50">{i + 1}</span>
            {h}
          </li>
        ))}
      </ol>
    ),
  },
  clear: { desc: 'clear the screen', run: () => CLEAR },

  // not listed in help
  ls: {
    hidden: true,
    desc: '',
    run: () => <Ls entries={LS} />,
  },
  cat: {
    hidden: true,
    desc: '',
    run: (a, sh) => {
      const hit = LS.find(([f]) => f.replace(/[/.].*$/, '') === (a[0] ?? '').replace(/[/.].*$/, ''));
      return hit ? COMMANDS[hit[1]].run([], sh) : <p>cat: {a[0] ?? ''}: no such file. Try <Run cmd="ls" />.</p>;
    },
  },
  cd: { hidden: true, desc: '', run: () => <p>You are already home. Try <Run cmd="ls" />.</p> },
  sudo: {
    hidden: true,
    desc: '',
    run: (a) =>
      a.join(' ') === 'hire-me' ? <Contact granted /> : <p className="text-[#ff5f56]">Nice try. This incident has been logged.</p>,
  },
  nmap: { hidden: true, desc: '', run: () => <Nmap /> },
  hack: { hidden: true, desc: '', run: () => <Hack /> },
  date: { hidden: true, desc: '', run: () => <p>{manilaNow()} (Asia/Manila)</p> },
  echo: { hidden: true, desc: '', run: (a) => <p>{a.join(' ')}</p> },
  exit: { hidden: true, desc: '', run: () => <p>There is no exit. There is <Run cmd="contact" />.</p> },
};

export const ALIASES: Record<string, string> = {
  about: 'whoami',
  '?': 'help',
  man: 'help',
  exp: 'experience',
  work: 'experience',
  certificates: 'certs',
  rules: 'detections',
  gh: 'github',
  contributions: 'github',
  cls: 'clear',
};

/** Tab completion: full replacement strings for the current input. */
export function complete(input: string): string[] {
  const parts = input.trimStart().split(/\s+/);
  if (parts.length <= 1) {
    return Object.keys(COMMANDS).filter((n) => n.startsWith(parts[0] ?? ''));
  }
  const [cmd, arg = ''] = parts;
  const pool: Record<string, string[]> = {
    project: PROJECTS.map((p) => slug(p.title)),
    skills: ['security', 'software', 'automation'],
    detections: DETECTIONS.map((d) => d.id),
    theme: Object.keys(THEMES),
    cat: LS.map(([f]) => f),
  };
  return (pool[cmd] ?? []).filter((o) => o.startsWith(arg)).map((o) => `${cmd} ${o}`);
}
