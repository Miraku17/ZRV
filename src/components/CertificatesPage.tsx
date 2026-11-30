import React, { useEffect } from 'react';
import { CERTIFICATES } from '../data/portfolio';
import { fmtDate } from '../lib/format';
import { THEMES, savedTheme } from '../terminal/context';
import { Crt, Prompt } from '../terminal/ui';

// Card tilt + foil position follow the pointer through CSS variables
const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
  el.style.setProperty('--ry', `${(x - 0.5) * 20}deg`);
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
};
const onLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};

const CertificatesPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Certificates | Zian Rinzler Valles';
  }, []);

  return (
    <div
      style={{ '--ph': THEMES[savedTheme()] } as React.CSSProperties}
      className="relative min-h-screen bg-black px-4 pb-24 pt-6 font-mono text-[0.9rem] leading-relaxed text-(--ph) [text-shadow:0_0_6px_color-mix(in_srgb,var(--ph)_45%,transparent)] md:px-10"
    >
      <Crt />
      <main className="mx-auto max-w-[900px]">
        <p>
          <Prompt path="~/certificates" />{' '}
          <a href="/" className="text-white underline decoration-(--ph)/50 underline-offset-4 hover:bg-(--ph) hover:text-black">
            cd ~
          </a>
          <span className="ml-3 opacity-50">back to the terminal</span>
        </p>
        <p className="mt-6">
          <Prompt path="~/certificates" /> <span className="text-white">ls -l</span>
        </p>
        <h1 className="mt-1 opacity-70">total {CERTIFICATES.length}, each verified on Credly. Select a card to check it.</h1>

        <div className="mt-8 grid gap-10 [perspective:1000px] sm:grid-cols-2">
          {CERTIFICATES.map((c) => (
            <a
              key={c.url}
              href={c.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${c.name}, verify on Credly (opens in a new tab)`}
              onPointerMove={onMove}
              onPointerLeave={onLeave}
              className="group relative block aspect-[5/6] border border-(--ph)/35 bg-black p-7 no-underline outline-none transition-transform duration-200 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d] hover:border-(--ph) focus-visible:border-(--ph) focus-visible:ring-2 focus-visible:ring-(--ph) motion-reduce:transform-none"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 mix-blend-color-dodge transition-opacity duration-300 group-hover:opacity-100 [background:conic-gradient(from_0deg_at_var(--mx,50%)_var(--my,50%),#a78bfa55,#60a5fa44,#34d39944,#fbbf2444,#f472b655,#a78bfa55)]" />
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.18),transparent_45%)]" />
              <div className="relative flex h-full flex-col [transform:translateZ(40px)]">
                <p className="text-[0.75rem] opacity-60">-r--r--r-- credly {fmtDate(c.issued)}</p>
                <img
                  src={c.image}
                  alt={`${c.name} badge`}
                  className="mx-auto mt-4 w-[60%] opacity-85 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:grayscale-0"
                />
                <div className="mt-auto">
                  <h2 className="text-[1.05rem] font-semibold leading-tight text-white">{c.name}</h2>
                  <p className="mt-2 text-[0.8rem] opacity-70">
                    {c.issuer}
                    <br />
                    issued {fmtDate(c.issued)}
                    {c.expires && <>, valid until {fmtDate(c.expires)}</>}
                  </p>
                  <p className="mt-3 text-[0.8rem] text-white underline decoration-(--ph)/50 underline-offset-4">verify on credly</p>
                </div>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
};

export default CertificatesPage;
