import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone, Menu, X } from 'lucide-react';
import { CharacterCanvas } from './components/CharacterCanvas';
import {
  impactStats,
  workExperience,
  languageProfiles,
  featuredProjects,
  pressAndWeb,
  reelEmbed,
  editedReels,
  directedReels,
  opsStats,
  assetMix,
  pillarMix,
  opsFlow,
  skillGroups,
} from './data';

/* ------------------------------------------------------------------ helpers */

/** Adds `.in` to every `.reveal` element once it scrolls into view. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Counts a number up when it first becomes visible; keeps any prefix/suffix text. */
const CountUp: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const m = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  const [shown, setShown] = useState(m ? m[1] + '0' + m[3] : value);
  useEffect(() => {
    if (!m || !ref.current) return;
    const target = parseInt(m[2].replace(/,/g, ''), 10);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1200);
        const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        setShown(m[1] + v.toLocaleString('en-US') + m[3]);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref}>{shown}</span>;
};

const SectionHead: React.FC<{ kicker: string; title: React.ReactNode; intro?: React.ReactNode; id?: string }> = ({ kicker, title, intro }) => (
  <div className="reveal mb-10 max-w-3xl">
    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-navy">{kicker}</p>
    <h2 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-tight md:text-5xl">{title}</h2>
    {intro && <p className="mt-4 text-lg leading-8 text-muted">{intro}</p>}
  </div>
);

const Serif: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="font-serif font-normal italic">{children}</span>
);

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'video', label: 'Video' },
  { id: 'system', label: 'System' },
  { id: 'experience', label: 'Experience' },
  { id: 'made', label: 'How I built this' },
];

const BRANDS = ['Hello Kitty', 'Stranger Things', 'Disney Frozen', 'DITA Lancier', 'Star Wars', 'CARNIVAL', 'LingLing Kwong', 'Superbrands Thailand', 'Mickey & Friends', 'Junni'];

/* ------------------------------------------------------------------ app */

export function App() {
  useReveal();
  const [look, setLook] = useState<'following' | 'idle' | 'eye-contact'>('idle');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const touch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const lookLabel =
    look === 'eye-contact'
      ? 'Eye contact'
      : look === 'following'
        ? touch
          ? 'Following your finger'
          : 'Following your cursor'
        : touch
          ? 'Drag anywhere, I’ll look there'
          : 'Move your cursor, I’ll follow it';

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* ---------------------------------------------------------- nav */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? 'border-b border-line bg-paper/85 backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8" aria-label="Main">
          <a href="#top" className="text-sm font-bold tracking-[0.18em] uppercase">
            Airada Suanjan
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="rounded-full px-3.5 py-2 text-sm text-muted transition-colors hover:bg-ink/5 hover:text-ink">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a
              href="mailto:airadasua@gmail.com"
              className="hidden rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Get in touch
            </a>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className="border-t border-line bg-paper px-5 pb-4 lg:hidden">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setMenuOpen(false)} className="block py-3 text-base font-medium">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main id="top">
        {/* ---------------------------------------------------------- hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-24 pb-16 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-32">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold tracking-wide text-muted">
              <span className="h-2 w-2 rounded-full bg-[#3aa76d]" aria-hidden="true" />
              Open to Social Media &amp; Content roles · Bangkok · Hybrid
            </p>
            <h1 className="rise mt-6 text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.98] font-semibold tracking-tight">
              {['I', 'plan,', 'write', 'and', 'produce'].map((w, i) => (
                <span key={i} style={{ ['--i' as string]: i }}>
                  {w}&nbsp;
                </span>
              ))}
              <span style={{ ['--i' as string]: 5 }}>
                <Serif>social content</Serif>&nbsp;
              </span>
              {['people', 'stop', 'scrolling', 'for.'].map((w, i) => (
                <span key={w} style={{ ['--i' as string]: i + 6 }}>
                  {w}&nbsp;
                </span>
              ))}
            </h1>
            <p className="reveal mt-6 max-w-xl text-lg leading-8 text-muted" style={{ ['--d' as string]: '300ms' }}>
              I’m <strong className="font-semibold text-ink">Airada Suanjan</strong>. I take content from the monthly calendar and copy to storyboards, shoots
              and Reels, and I build the systems and pages around it. 6+ years in content, working in Thai, English and Japanese.
            </p>
            <div className="reveal mt-8 flex flex-wrap gap-3" style={{ ['--d' as string]: '400ms' }}>
              <a href="#video" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5">
                Watch my Reels <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a href="#work" className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-card px-6 py-3.5 text-sm font-semibold transition-colors hover:border-ink/40">
                See all work
              </a>
            </div>
          </div>

          {/* viewfinder with the live portrait */}
          <div className="reveal relative order-first mx-auto w-full max-w-[520px] lg:order-none" style={{ ['--d' as string]: '200ms' }}>
            <div className="relative aspect-[1/1] overflow-hidden sm:aspect-[4/5] rounded-[28px] shadow-[0_30px_80px_-30px_rgba(23,25,30,0.45)]">
              <CharacterCanvas onStateChange={setLook} />
              <span className="corner top-4 left-4 border-t-2 border-l-2" aria-hidden="true" />
              <span className="corner top-4 right-4 border-t-2 border-r-2" aria-hidden="true" />
              <span className="corner bottom-4 left-4 border-b-2 border-l-2" aria-hidden="true" />
              <span className="corner right-4 bottom-4 border-r-2 border-b-2" aria-hidden="true" />
              <div className="absolute top-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur">
                <span className="rec-dot h-2 w-2 rounded-full bg-[#ff4d4d]" aria-hidden="true" /> Live
              </div>
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-black/45 px-4 py-3 text-white backdrop-blur" aria-live="polite">
                <span className="text-sm font-medium">{lookLabel}</span>
                <span className="text-[11px] tracking-wide text-white/75">AI video + code</span>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              Built with Google Flow and vibe coding. <a href="#made" className="font-semibold text-ink underline underline-offset-4">How I made it</a>
            </p>
          </div>
        </section>

        {/* ---------------------------------------------------------- marquee */}
        <div className="marquee-wrap overflow-hidden border-y border-line bg-card py-5" aria-label="Campaigns I worked on">
          <div className="marquee">
            {[...BRANDS, ...BRANDS].map((b, i) => (
              <span key={i} className="mx-6 flex items-center gap-6 text-xl whitespace-nowrap text-ink/70 md:text-2xl" aria-hidden={i >= BRANDS.length}>
                <Serif>{b}</Serif>
                <span className="h-1.5 w-1.5 rounded-full bg-sky" />
              </span>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------------- impact */}
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8" aria-label="Impact">
          <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {impactStats.map((s, i) => (
              <div key={s.label} className="reveal bg-card p-6" style={{ ['--d' as string]: `${i * 80}ms` }}>
                <div className="text-4xl font-semibold tracking-tight">
                  <CountUp value={s.value} />
                </div>
                <div className="mt-2 text-sm font-semibold">{s.label}</div>
                <p className="mt-2 text-sm leading-6 text-muted">{s.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------- video */}
        <section id="video" className="bg-ink py-24 text-paper">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="reveal mb-12 max-w-3xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-sky uppercase">Short-form video</p>
              <h2 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-tight md:text-5xl">
                Reels I <Serif>edited</Serif> &amp; <Serif>directed</Serif>
              </h2>
            </div>
            {[
              { heading: 'Edited by Me', sub: 'Cut, pacing, text and music: edited end to end.', reels: editedReels },
              { heading: 'From Storyboard to Final Cut', sub: 'I wrote the storyboard, briefed the editor and directed on set.', reels: directedReels },
            ].map((g) => (
              <div key={g.heading} className="mb-14 last:mb-0">
                <div className="reveal mb-6 flex flex-col gap-1 border-t border-white/15 pt-5 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-2xl font-semibold">{g.heading}</h3>
                  <p className="text-sm text-white/70">{g.sub}</p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {g.reels.map((r, i) => (
                    <figure key={r.id} className="reveal" style={{ ['--d' as string]: `${i * 90}ms` }}>
                      <div className="relative mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10">
                        <iframe
                          src={reelEmbed(r.id)}
                          title={r.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full"
                          style={{ border: 'none' }}
                          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                      <figcaption className="mx-auto mt-4 flex max-w-[340px] items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold">{r.title}</div>
                          <p className="mt-1 text-sm leading-6 text-white/70">{r.note}</p>
                        </div>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Watch ${r.title} on Facebook`}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-paper hover:text-ink"
                        >
                          <ArrowUpRight size={16} />
                        </a>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------- content system */}
        <section id="system" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionHead
            kicker="Case study · Content operations"
            title={
              <>
                The <Serif>Content Master Plan</Serif>
              </>
            }
            intro="A Google Sheets system I built so graphic designers and video editors work from one plan. Each asset carries its brief, copy, owner and status from planning to publishing, and the dashboard rolls everything up by month, market and pillar."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {opsStats.map((s, i) => (
              <div key={s.label} className="reveal rounded-3xl border border-line bg-card p-6" style={{ ['--d' as string]: `${i * 80}ms` }}>
                <div className="text-4xl font-semibold tracking-tight">
                  <CountUp value={s.value} />
                </div>
                <div className="mt-2 text-sm text-muted">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {[
              { title: 'Asset mix, all markets (2026)', rows: assetMix },
              { title: 'Content pillars, Thailand (2026)', rows: pillarMix },
            ].map((c) => {
              const max = Math.max(...c.rows.map((r) => r.value));
              return (
                <div key={c.title} className="reveal rounded-3xl border border-line bg-card p-6">
                  <h3 className="mb-5 text-sm font-semibold">{c.title}</h3>
                  <ul className="space-y-3">
                    {c.rows.map((r, i) => (
                      <li key={r.label} className="grid grid-cols-[110px_1fr_44px] items-center gap-3 text-sm">
                        <span className="text-muted">{r.label}</span>
                        <span className="h-3 rounded-full bg-sky-soft">
                          <span
                            className="bar block h-3 rounded-full bg-navy"
                            style={{ width: `${(r.value / max) * 100}%`, ['--d' as string]: `${i * 70}ms` }}
                          />
                        </span>
                        <span className="text-right font-semibold tabular-nums">{r.value}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <ol className="mt-6 grid gap-3 md:grid-cols-5">
            {opsFlow.map((f, i) => (
              <li key={f.step} className="reveal rounded-3xl border border-line bg-card p-5" style={{ ['--d' as string]: `${i * 80}ms` }}>
                <div className="font-serif text-3xl text-navy italic">0{i + 1}</div>
                <div className="mt-1 text-lg font-semibold">{f.step}</div>
                <p className="mt-2 text-sm leading-6 text-muted">{f.detail}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-muted">The live sheet holds unreleased campaigns, so figures are aggregated and team names are removed.</p>
        </section>

        {/* ---------------------------------------------------------- work */}
        <section id="work" className="border-t border-line bg-card py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead
              kicker="Selected work"
              title={
                <>
                  Campaign copy, <Serif>press</Serif> &amp; web pages
                </>
              }
            />
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featuredProjects.map((p, i) => (
                <a
                  key={p.title}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reveal group block overflow-hidden rounded-3xl border border-line bg-paper transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(23,25,30,0.5)]"
                  style={{ ['--d' as string]: `${(i % 3) * 80}ms` }}
                >
                  <div className="aspect-[1200/630] overflow-hidden bg-sky-soft">
                    <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-semibold tracking-[0.16em] text-navy uppercase">{p.category}</p>
                    <h3 className="mt-2 text-xl font-semibold">{p.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{p.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                      View project <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </a>
              ))}
            </div>

            <h3 className="reveal mt-20 mb-6 text-2xl font-semibold">Press releases, landing pages &amp; forms</h3>
            <div className="grid gap-6 md:grid-cols-3">
              {pressAndWeb.map((p, i) => (
                <a
                  key={p.title}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reveal group block overflow-hidden rounded-3xl border border-line bg-paper transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(23,25,30,0.5)]"
                  style={{ ['--d' as string]: `${i * 80}ms` }}
                >
                  <div className="aspect-[16/9] overflow-hidden bg-sky-soft">
                    {p.image ? (
                      <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full flex-col justify-center gap-2 px-8" aria-hidden="true">
                        {['Full name', 'Phone number', 'Email'].map((f) => (
                          <div key={f} className="rounded-lg border border-ink/10 bg-card px-3 py-2 text-xs text-muted">
                            {f}
                          </div>
                        ))}
                        <div className="mt-1 w-28 rounded-full bg-ink py-2 text-center text-[11px] font-semibold text-paper">Register</div>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-semibold tracking-[0.16em] text-navy uppercase">{p.category}</p>
                    <h4 className="mt-2 text-lg font-semibold">{p.title}</h4>
                    <p className="mt-2 text-sm leading-6 text-muted">{p.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- experience */}
        <section id="experience" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionHead
            kicker="Experience"
            title={
              <>
                Six years of <Serif>content</Serif>, across three languages
              </>
            }
          />
          <div className="reveal mb-10 rounded-3xl bg-sky-soft p-6 md:p-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-navy uppercase">Key achievement</p>
            <p className="mt-3 max-w-4xl text-xl leading-8">
              Managed creative content and event support for <Serif>OWNDAYS meets LingLing Kwong</Serif>, reaching #1 social engagement among eyewear
              competitors during the event month.
            </p>
          </div>
          <ol className="relative border-l border-line">
            {workExperience.map((r, i) => (
              <li key={r.title + r.period} className="reveal relative pb-12 pl-8 last:pb-0 md:pl-12" style={{ ['--d' as string]: `${i * 60}ms` }}>
                <span className="absolute top-1.5 -left-[7px] h-3.5 w-3.5 rounded-full border-2 border-paper bg-navy" aria-hidden="true" />
                <div className="grid gap-2 md:grid-cols-[220px_1fr] md:gap-10">
                  <p className="text-sm font-semibold text-muted">{r.period}</p>
                  <div>
                    <h3 className="text-xl font-semibold">{r.title}</h3>
                    <p className="text-sm text-muted">{r.company}</p>
                    <p className="mt-3 leading-7">{r.description}</p>
                    <ul className="mt-3 space-y-1.5">
                      {r.results.map((x) => (
                        <li key={x} className="flex gap-3 text-sm leading-6 text-muted">
                          <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-sky" aria-hidden="true" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------------------------------------------------------- skills */}
        <section id="skills" className="border-t border-line bg-card py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead kicker="Skills" title={<>What I bring to the <Serif>team</Serif></>} />
            <div className="grid gap-6 lg:grid-cols-3">
              {skillGroups.map((g, i) => (
                <div key={g.title} className="reveal rounded-3xl border border-line bg-paper p-6" style={{ ['--d' as string]: `${i * 80}ms` }}>
                  <h3 className="text-lg font-semibold">{g.title}</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {g.items.map((s) => (
                      <li key={s} className="rounded-full border border-line bg-card px-3 py-1.5 text-sm">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1fr_1fr_1.2fr]">
              {languageProfiles.map((l, i) => (
                <div key={l.name} className="reveal rounded-3xl border border-line bg-paper p-6" style={{ ['--d' as string]: `${i * 80}ms` }}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-semibold">{l.name}</h3>
                    <span className="text-sm font-semibold text-navy">{l.level}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted">{l.detail}</p>
                </div>
              ))}
              <div className="reveal rounded-3xl bg-ink p-6 text-paper">
                <p className="text-xs font-semibold tracking-[0.16em] text-sky uppercase">Education</p>
                <h3 className="mt-2 text-lg font-semibold">B.A. Business Japanese</h3>
                <p className="mt-1 text-sm text-white/75">Panyapiwat Institute of Management · GPA 3.77 · First-Class Honors, Gold Medal</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- how I built this */}
        <section id="made" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionHead
            kicker="Vibe coding"
            title={
              <>
                How I built this site <Serif>with AI</Serif>
              </>
            }
            intro="The portrait at the top isn’t a GIF. I directed AI tools to generate it, then coded a small engine that picks the right video frame for wherever your cursor is."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                img: '/character/process-portrait.webp',
                step: 'Generate the portrait',
                text: 'Turned my photo into a consistent studio portrait with an image model, using a prompt I wrote and refined.',
              },
              {
                img: '/character/process-frames.webp',
                step: 'Direct the motion',
                text: 'Wrote a shot brief for Google Flow: locked camera, one slow circle, eyes leading the head, no talking.',
              },
              {
                img: '/character/process-map.webp',
                step: 'Map every frame',
                text: 'Measured where the head and eyes point in each of 192 frames, then the site shows the frame closest to your cursor.',
              },
            ].map((s, i) => (
              <figure key={s.step} className="reveal overflow-hidden rounded-3xl border border-line bg-card" style={{ ['--d' as string]: `${i * 100}ms` }}>
                <div className="aspect-[16/10] overflow-hidden bg-sky-soft">
                  <img src={s.img} alt="" loading="lazy" className="h-full w-full object-contain" />
                </div>
                <figcaption className="p-6">
                  <div className="font-serif text-3xl text-navy italic">0{i + 1}</div>
                  <div className="mt-1 text-lg font-semibold">{s.step}</div>
                  <p className="mt-2 text-sm leading-6 text-muted">{s.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="reveal mt-6 text-sm text-muted">Stack: React, Vite and Tailwind, deployed on Vercel. Built in conversation with Claude.</p>
        </section>

        {/* ---------------------------------------------------------- contact */}
        <section id="contact" className="bg-ink py-24 text-paper">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="reveal max-w-4xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-sky uppercase">Contact</p>
              <h2 className="mt-3 text-[clamp(2.4rem,6vw,4.8rem)] leading-[1] font-semibold tracking-tight">
                Let’s make content people <Serif>remember</Serif>.
              </h2>
            </div>
            <div className="reveal mt-10 grid gap-4 md:grid-cols-3">
              <a href="mailto:airadasua@gmail.com" className="group flex items-center gap-4 rounded-3xl border border-white/15 p-6 transition-colors hover:bg-white/5">
                <Mail size={20} className="text-sky" />
                <span>
                  <span className="block text-xs text-white/70">Email</span>
                  <span className="font-semibold">airadasua@gmail.com</span>
                </span>
              </a>
              <a href="tel:+66917109191" className="group flex items-center gap-4 rounded-3xl border border-white/15 p-6 transition-colors hover:bg-white/5">
                <Phone size={20} className="text-sky" />
                <span>
                  <span className="block text-xs text-white/70">Phone</span>
                  <span className="font-semibold">(+66) 091-710-9191</span>
                </span>
              </a>
              <div className="flex items-center gap-4 rounded-3xl border border-white/15 p-6">
                <MapPin size={20} className="text-sky" />
                <span>
                  <span className="block text-xs text-white/70">Location</span>
                  <span className="font-semibold">Bangkok · Remote / Hybrid / Onsite</span>
                </span>
              </div>
            </div>
            <p className="mt-16 text-xs text-white/50">© 2026 Airada Suanjan</p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
