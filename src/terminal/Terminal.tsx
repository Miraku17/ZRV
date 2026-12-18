import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ALIASES, CLEAR, COMMANDS, complete } from './commands';
import { SPLASH_MS, ShellContext, THEMES, savedTheme, type ThemeName } from './context';
import { Motd, Splash } from './outputs';
import { Crt, Prompt, Run } from './ui';

/**
 * The portfolio as a shell session. The visitor "ssh"es in, the big ZRV banner loads,
 * then the prompt is theirs. The tmux-style bar at the bottom is the no-typing way around.
 */
const SSH = 'ssh zian@soc';
const SSH_LOG = [
  'Connecting to soc (127.0.0.1) port 22...',
  'Authenticated to soc using "publickey".',
  'Authorized users only. All activity on this system is monitored and logged.',
];
const WINDOWS = ['whoami', 'experience', 'projects', 'github', 'skills', 'detections', 'certs', 'contact'];

type Line = { k: number; cmd?: string; node: React.ReactNode };

const Clock: React.FC = () => {
  const fmt = () =>
    new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit',
    });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return <>Manila {t}</>;
};

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([]);
  const [typing, setTyping] = useState<string | null>(''); // the ssh command being typed; null once it has run
  const [booted, setBooted] = useState(false);
  const [input, setInput] = useState('');
  const [theme, setThemeState] = useState<ThemeName>(savedTheme);
  const [active, setActive] = useState('');
  const history = useRef<string[]>([]);
  const histIdx = useRef(-1);
  const nextKey = useRef(0);
  const scrollTo = useRef<number | null>(null);
  // The full login animation plays once per browser session; reloads and trips back from /certificates skip it.
  const [replay] = useState(() => sessionStorage.getItem('zrv-booted') === '1');
  const skip = useRef(replay);
  const inputRef = useRef<HTMLInputElement>(null);
  const fine = window.matchMedia('(pointer: fine)').matches;

  const push = useCallback((node: React.ReactNode, cmd?: string) => {
    const k = nextKey.current++;
    setLines((l) => [...l, { k, cmd, node }]);
    return k;
  }, []);

  const setTheme = useCallback((t: ThemeName) => {
    setThemeState(t);
    localStorage.setItem('zrv-theme', t);
  }, []);

  const run = useCallback(
    (raw: string) => {
      const text = raw.trim();
      histIdx.current = -1;
      if (text) history.current.push(text);
      const [first = '', ...args] = text.split(/\s+/);
      const name = ALIASES[first.toLowerCase()] ?? first.toLowerCase();
      const cmd = COMMANDS[name];
      if (cmd && WINDOWS.includes(name)) setActive(name);
      const out = !text ? null : cmd ? (
        cmd.run(args, { setTheme, history: [...history.current] })
      ) : (
        <p>
          command not found: {first}. Type <Run cmd="help" />.
        </p>
      );
      if (out === CLEAR) return setLines([]);
      scrollTo.current = push(out, raw);
    },
    [push, setTheme],
  );

  // Boot script. Any key or click skips the animation.
  useEffect(() => {
    let cancelled = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const waiting = new Set<() => void>();
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        if (still || skip.current) return resolve();
        const done = () => {
          clearTimeout(id);
          waiting.delete(done);
          resolve();
        };
        const id = setTimeout(done, ms);
        waiting.add(done);
      });
    const onSkip = () => {
      skip.current = true;
      waiting.forEach((done) => done());
    };
    window.addEventListener('keydown', onSkip);
    window.addEventListener('pointerdown', onSkip);
    (async () => {
      await sleep(250); // also lets StrictMode's throwaway first mount cancel before anything prints
      for (let i = 1; i <= SSH.length; i++) {
        if (cancelled) return;
        setTyping(SSH.slice(0, i));
        await sleep(50);
      }
      await sleep(250);
      if (cancelled) return;
      setTyping(null);
      push(
        <p>
          <Prompt who="you@internet" /> <span className="text-white">{SSH}</span>
        </p>,
      );
      for (const msg of SSH_LOG) {
        await sleep(160);
        if (cancelled) return;
        push(<p className="opacity-70">{msg}</p>);
      }
      push(<Splash skip={skip} instant={replay} />);
      await sleep(SPLASH_MS + 200);
      if (cancelled) return;
      push(<Motd />);
      setBooted(true);
      sessionStorage.setItem('zrv-booted', '1');
      window.removeEventListener('keydown', onSkip);
      window.removeEventListener('pointerdown', onSkip);
    })();
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onSkip);
      window.removeEventListener('pointerdown', onSkip);
    };
  }, [push, replay]);

  // Scroll a command the visitor ran to the top of the screen; follow the boot log otherwise.
  useEffect(() => {
    if (scrollTo.current !== null) {
      document.getElementById(`ln-${scrollTo.current}`)?.scrollIntoView({ block: 'start' });
      scrollTo.current = null;
    } else if (!booted) {
      window.scrollTo(0, document.body.scrollHeight);
    }
  }, [lines, booted]);

  // Start typing anywhere and the keys land in the prompt.
  useEffect(() => {
    if (!booted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && document.activeElement !== inputRef.current)
        inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [booted]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = history.current;
    if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      histIdx.current = histIdx.current < 0 ? h.length - 1 : Math.max(0, histIdx.current - 1);
      setInput(h[histIdx.current]);
    } else if (e.key === 'ArrowDown' && histIdx.current >= 0) {
      e.preventDefault();
      histIdx.current += 1;
      if (histIdx.current >= h.length) {
        histIdx.current = -1;
        setInput('');
      } else setInput(h[histIdx.current]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const opts = complete(input);
      if (opts.length === 1) setInput(opts[0] + ' ');
      else if (opts.length > 1)
        push(
          <p className="flex flex-wrap gap-x-5">
            {opts.map((o) => (
              <span key={o}>{o.split(' ').pop()}</span>
            ))}
          </p>,
          input,
        );
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key === 'c') {
      e.preventDefault();
      push(null, `${input}^C`);
      setInput('');
    }
  };

  return (
    <ShellContext.Provider value={{ run }}>
      <div
        style={{ '--ph': THEMES[theme] } as React.CSSProperties}
        className="relative min-h-screen bg-black px-4 pb-24 pt-6 font-mono text-[0.9rem] leading-relaxed text-(--ph) [text-shadow:0_0_6px_color-mix(in_srgb,var(--ph)_45%,transparent)] md:px-10"
        onClick={() => {
          // keep text selectable: only grab focus on a plain click with a mouse
          if (booted && fine && !window.getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        <Crt />
        <main className="mx-auto max-w-[1100px]" role="log" aria-label="Terminal output">
          <h1 className="sr-only">Zian Rinzler Valles, SOC Analyst and full-stack developer</h1>
          {lines.map((l) => (
            <div key={l.k} id={`ln-${l.k}`} className={`scroll-mt-4 ${l.cmd === undefined ? 'mt-1' : 'mt-3'}`}>
              {l.cmd !== undefined && (
                <p>
                  <Prompt /> <span className="text-white">{l.cmd}</span>
                </p>
              )}
              {l.node && <div className="mt-1">{l.node}</div>}
            </div>
          ))}

          {!booted ? (
            typing !== null && (
              <p className="mt-1">
                <Prompt who="you@internet" /> <span className="text-white">{typing}</span>
                <span className="ml-0.5 inline-block h-[1.1em] w-[0.6em] animate-pulse bg-(--ph) align-text-bottom" />
              </p>
            )
          ) : (
            <form
              className="mt-3 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                run(input);
                setInput('');
              }}
            >
              <Prompt />
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                autoFocus={fine}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-label="Type a command, for example help"
                className="min-w-0 flex-1 bg-transparent text-white caret-(--ph) outline-none"
              />
            </form>
          )}
        </main>

        {!booted && !replay && (
          <p className="fixed bottom-4 right-4 z-30 text-[0.8rem] opacity-50">
            {fine ? 'press any key to skip' : 'tap to skip'}
          </p>
        )}

        {/* tmux-style status bar: the no-typing way around. It attaches once the session is up. */}
        {booted && (
          <nav
            aria-label="Sections"
            className="fixed inset-x-0 bottom-0 z-30 flex h-9 items-center gap-1 overflow-x-auto bg-(--ph) px-2 text-[0.8rem] text-black [text-shadow:none]"
          >
            <span className="mr-2 shrink-0 font-semibold">[zrv]</span>
            {WINDOWS.map((w, i) => (
              <button
                key={w}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  run(w);
                }}
                aria-current={active === w ? 'true' : undefined}
                className={`shrink-0 px-2 py-0.5 focus-visible:outline-2 focus-visible:outline-black ${active === w ? 'bg-black text-(--ph)' : 'hover:bg-black/15'}`}
              >
                {i}:{w}
                {active === w ? '*' : ''}
              </button>
            ))}
            <span className="ml-auto hidden shrink-0 pl-4 sm:inline">
              zian@soc <Clock />
            </span>
          </nav>
        )}
      </div>
    </ShellContext.Provider>
  );
}
