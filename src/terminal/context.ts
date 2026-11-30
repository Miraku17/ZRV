import { createContext } from 'react';

export const THEMES = { green: '#39ff7a', amber: '#ffb000', purple: '#c4b5fd' } as const;
export type ThemeName = keyof typeof THEMES;

/** How long the ZRV login banner takes to load. */
export const SPLASH_MS = 2000;

export const savedTheme = (): ThemeName => {
  const t = localStorage.getItem('zrv-theme');
  return t && t in THEMES ? (t as ThemeName) : 'green';
};

/** What a command can reach in the shell when it runs. */
export interface Shell {
  setTheme: (t: ThemeName) => void;
  history: string[];
}

/** Lets command output render clickable commands that run in the shell. */
export const ShellContext = createContext<{ run: (cmd: string) => void }>({ run: () => {} });
