import React, { useContext } from 'react';
import { ShellContext } from './context';

const LINK =
  'text-white underline decoration-(--ph)/50 underline-offset-4 hover:bg-(--ph) hover:text-black hover:no-underline focus-visible:bg-(--ph) focus-visible:text-black focus-visible:no-underline focus-visible:outline-none';

/** Scanlines and vignette over the whole screen. */
export const Crt: React.FC = () => (
  <>
    <div className="pointer-events-none fixed inset-0 z-20 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.22)_0px,rgba(0,0,0,0.22)_1px,transparent_1px,transparent_3px)]" />
    <div className="pointer-events-none fixed inset-0 z-20 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.7))]" />
  </>
);

export const Prompt: React.FC<{ path?: string; who?: string }> = ({ path = '~', who = 'zian@soc' }) => (
  <span className="whitespace-nowrap">
    <span className="text-white">{who}</span>:<span className="text-[#7cc4ff]">{path}</span>$
  </span>
);

/** A command you can click instead of type. */
export const Run: React.FC<{ cmd: string; children?: React.ReactNode }> = ({ cmd, children }) => {
  const { run } = useContext(ShellContext);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        run(cmd);
      }}
      className={LINK}
    >
      {children ?? cmd}
    </button>
  );
};

export const Ext: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className={LINK}>
    {children}
  </a>
);

export const Rule: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center gap-3 text-white">
    <span>{children}</span>
    <span className="h-px flex-1 bg-(--ph)/30" />
  </div>
);
