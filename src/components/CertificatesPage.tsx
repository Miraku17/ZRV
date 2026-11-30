import React, { useEffect } from 'react';
import { CERTIFICATES } from '../data/portfolio';
import { Nav } from './Nav';
import { Footer } from './Footer';

const fmt = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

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
    <>
      <Nav />
      <main className="min-h-screen bg-black px-5 pb-28 pt-32 md:px-12 md:pt-40">
        <div className="mx-auto max-w-[900px]">
          <h1 className="font-serif text-[clamp(2.6rem,6vw,5rem)] font-black leading-none -tracking-[0.03em] text-white">
            Certificates
          </h1>
          <p className="mt-4 max-w-[46ch] font-sans text-[0.95rem] font-light leading-relaxed text-white/50">
            Each one is verified on Credly. Select a card to check it.
          </p>

          <div className="mt-14 grid gap-10 [perspective:1000px] sm:grid-cols-2">
            {CERTIFICATES.map((c) => (
              <a
                key={c.url}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${c.name}, verify on Credly (opens in a new tab)`}
                onPointerMove={onMove}
                onPointerLeave={onLeave}
                className="group relative block aspect-[5/7] rounded-[18px] border border-white/10 bg-[#07060b] p-7 no-underline outline-none transition-transform duration-200 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-[#a78bfa] motion-reduce:transform-none"
              >
                <div className="pointer-events-none absolute inset-0 rounded-[18px] opacity-0 mix-blend-color-dodge transition-opacity duration-300 group-hover:opacity-100 [background:conic-gradient(from_0deg_at_var(--mx,50%)_var(--my,50%),#a78bfa55,#60a5fa44,#34d39944,#fbbf2444,#f472b655,#a78bfa55)]" />
                <div className="pointer-events-none absolute inset-0 rounded-[18px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.22),transparent_45%)]" />
                <div className="relative flex h-full flex-col [transform:translateZ(40px)]">
                  <img
                    src={c.image}
                    alt={`${c.name} badge`}
                    className="mx-auto mt-2 w-[62%] drop-shadow-[0_18px_30px_rgba(167,139,250,0.25)]"
                  />
                  <div className="mt-auto">
                    <h2 className="font-serif text-[1.3rem] font-bold leading-tight text-white">{c.name}</h2>
                    <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-white/45">
                      {c.issuer}
                      <br />
                      Issued {fmt(c.issued)}
                      {c.expires && <>, valid until {fmt(c.expires)}</>}
                    </p>
                    <p className="mt-4 font-sans text-[0.8rem] text-[#c4b5fd]">Verify on Credly</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default CertificatesPage;
