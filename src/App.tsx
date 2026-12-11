import React, { useState, useCallback, useEffect } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Languages,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { CharacterCanvas, TelemetryData } from './components/CharacterCanvas';
import { MagneticCursor } from './components/MagneticCursor';
import { Header } from './components/Header';
import { HeroContent } from './components/HeroContent';
import { Modals } from './components/Modals';
import { sound } from './utils/audio';

const impactStats = [
  {
    value: '6+',
    label: 'Years in Content',
    detail: 'Social content, copywriting, localization and campaign communications for retail and service brands.',
  },
  {
    value: '800+',
    label: 'Assets Planned in 2026',
    detail: 'Statics, Reels, videos and landing pages for TH, MY and KH, run through a content system I built in Google Sheets.',
  },
  {
    value: '60K',
    label: 'Followers in 3 Months',
    detail: 'Grew a brand Facebook page from 0 to 60,000 followers at Asia Alliance Partner.',
  },
  {
    value: '#1',
    label: 'Social Engagement',
    detail: 'Top engagement among eyewear competitors during the OWNDAYS meets LingLing Kwong event month.',
  },
  {
    value: 'TH · EN · JP',
    label: 'Trilingual Copy',
    detail: 'Writes and localizes brand copy across three languages, TOEIC 855 and JLPT N3.',
  },
];

const workExperience = [
  {
    title: 'Content Writer & Translator',
    company: 'OWNDAYS (THAILAND) CO., LTD.',
    period: 'September 2024 – Present',
    description:
      'Localized marketing and social media content (JP/EN → TH) and supported campaign landing pages, PR, and event communications.',
    results: [
      'Managed OWNDAYS meets LingLing Kwong event — delivered #1 social engagement among competitors',
      'Storyboarded, briefed and directed on-set shoots for brand Reels; edited event Reels myself',
      'Built the content master plan used by designers and editors to plan 800+ assets across TH, MY and KH',
      'Localized 5+ major campaign collaborations (Hello Kitty, Stranger Things, Disney Frozen, DITA Lancier)',
      'Wrote press releases and built campaign landing pages and registration forms with HTML/CSS and Google Apps Script',
    ],
  },
  {
    title: 'Japanese Coordinator',
    company: 'ASIA ALLIANCE PARTNER CO., LTD.',
    period: 'June 2021 – August 2024',
    description:
      'Produced and translated external and internal communications (EN/JP → TH), and authored Japanese articles to engage cross-border audiences.',
    results: ['EN/JP → TH translation', 'Website & internal comms', 'Grew Facebook to 60,000 followers'],
  },
  {
    title: 'General Affairs Administrator',
    company: 'ASIA ALLIANCE PARTNER CO., LTD.',
    period: 'October 2019 – June 2021',
    description:
      'Handled general affairs and HR tasks, documentation control, vendor coordination, and event logistics to ensure operational continuity.',
    results: ['GA & HR administration', 'Documentation control', 'Vendor & event coordination'],
  },
  {
    title: 'Product Planning',
    company: 'JTB (THAILAND) LIMITED',
    period: 'May 2018 – September 2019',
    description:
      'Planned tailored travel itineraries for Japanese clients, coordinated suppliers, and produced Japanese promotional materials in Photoshop.',
    results: ['Travel itinerary planning', 'Supplier coordination', 'Japanese marketing design'],
  },
];

const languageProfiles = [
  {
    name: 'Thai',
    level: 'Native',
    detail: 'Professional communication, written clarity, and cultural nuance in business and marketing contexts.',
  },
  {
    name: 'English',
    level: 'TOEIC 855',
    detail: 'Strong written and spoken communication skills with a high standard of corporate messaging.',
  },
  {
    name: 'Japanese',
    level: 'JLPT N3',
    detail: 'Effective communication and coordination with Japanese stakeholders and bilingual business workflows.',
  },
];

const featuredProjects = [
  {
    title: 'OWNDAYS × Hello Kitty',
    category: 'Localized product copy',
    description: 'Adapted character collaboration messaging for Thai audiences with a playful, brand-safe tone that preserved product appeal and campaign consistency.',
    url: 'https://www.owndays.com/th/th/news/hellokitty',
    image: 'https://cdn.gamma.app/d3jfdbe80pdnt49/009ad145f5d94acbb2dbb7b1aec32719/original/ogp_1200x630_without.webp',
  },
  {
    title: 'OWNDAYS × Stranger Things',
    category: 'Campaign storytelling',
    description: 'Translated and localized a pop-culture campaign into Thai, bringing the dark, nostalgic tone of Stranger Things into a clear and engaging retail message.',
    url: 'https://www.owndays.com/th/th/news/stranger-things',
    image: 'https://cdn.gamma.app/d3jfdbe80pdnt49/699e781cdb8a49999a43eae5c6436762/original/ogp-1200x630.webp',
  },
  {
    title: 'OWNDAYS × DITA Lancier',
    category: 'Premium brand copy',
    description: 'Crafted elegant, premium product copy that elevated the partnership story while maintaining a polished, high-end brand voice for Thai consumers.',
    url: 'https://www.owndays.com/th/th/news/dita-lancier',
    image: 'https://cdn.gamma.app/d3jfdbe80pdnt49/f04dbaf06f4a4a01886b6a6120b34ed6/original/ogp_1200x630.jpg',
  },
  {
    title: 'FROZEN | OWNDAYS',
    category: 'Original Thai copy',
    description: 'Created local campaign copy for a Disney-inspired collection, blending magical visual storytelling with clear product positioning and consumer appeal.',
    url: 'https://www.owndays.com/th/th/news/frozen',
    image: 'https://cdn.gamma.app/d3jfdbe80pdnt49/b289d7cb3810464f818d639785b026ad/original/ogp_1200x630.webp',
  },
  {
    title: 'Junni with Thee & Phee',
    category: 'Family-focused campaign copy',
    description: 'Wrote original Thai messaging designed for a younger audience, emphasizing warmth, lifestyle relevance, and playful brand personality.',
    url: 'https://www.owndays.com/th/th/news/junni-th',
    image: 'https://cdn.gamma.app/d3jfdbe80pdnt49/a5a634791098475fa0ccd45b7d33ab43/original/ogp-1200x630.webp',
  },
  {
    title: 'OWNDAYS PR & Content Pages',
    category: 'Landing page & webpage development',
    description: 'Built campaign and PR pages using HTML/CSS, integrating copy, structure, and user flow to support online visibility and conversion-focused content.',
    url: 'https://www.owndays.com/th/th/information/971',
    image: 'https://cdn.gamma.app/d3jfdbe80pdnt49/ab95d7ac5c604fbfb2821a819e7a704c/original/56758bcd-ca69-4e48-802d-b790a582057d.webp',
  },
];

const pressAndWeb = [
  {
    title: 'OWNDAYS Wins Superbrands Thailand, 2 Years Running',
    category: 'Press release',
    description: 'Wrote the Thai press release announcing the award, voted by more than 15,000 consumers, and built its web page.',
    url: 'https://www.owndays.com/th/th/information/1114',
    image: 'https://www.owndays.com/storage/information/thumbnail/1107db50-6c52-4281-8cf0-e7251f9c665b.webp',
  },
  {
    title: 'OWNDAYS | CARNIVAL Collection Launch',
    category: 'Press release & landing page',
    description: 'Launch story for the limited collection with Mario and Marco Maurer: pop-up event at CentralWorld, spokesperson quotes and sales details.',
    url: 'https://www.owndays.com/th/th/information/1035',
    image: 'https://www.owndays.com/storage/information/thumbnail/7c95af3f-a42d-4aad-a73c-019a22681530.webp',
  },
  {
    title: 'OWNDAYS meets LingLing Kwong — Queue Registration',
    category: 'Registration form',
    description: 'Built the public sign-up page and form for the 100 pre-event queue cards; all slots were taken.',
    url: 'https://www.owndays.com/th/th/information/1070',
    image: '',
  },
];

const reelEmbed = (id: string) =>
  `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(`https://www.facebook.com/reel/${id}/`)}&show_text=false&width=320&t=0`;

const editedReels = [
  {
    id: '1086849523983362',
    title: 'Expo Day Is On!',
    note: 'Running-expo booth recap for OWNDAYS Thailand.',
    url: 'https://www.facebook.com/share/r/1FkgDWBPoN/',
  },
  {
    id: '1135548882457935',
    title: "Disney's Mickey & Friends | OWNDAYS — Day 3",
    note: 'Event-day Reel inviting people to the pop-up.',
    url: 'https://www.facebook.com/share/r/1FTtWNzpGA/',
  },
];

const directedReels = [
  {
    id: '28310791548545959',
    title: 'A Day with OWNDAYS',
    note: 'A day-in-the-life story following our staff.',
    url: 'https://www.facebook.com/share/r/1942PKfjXc/',
  },
  {
    id: '1914451426182405',
    title: 'No Match for the Thai Sun',
    note: 'A comedy skit that sells OWNDAYS sunglasses.',
    url: 'https://www.facebook.com/share/r/1FMKVzLzxQ/',
  },
  {
    id: '1887414792619914',
    title: 'Dear Guest, Your Invitation Awaits',
    note: 'Invitation teaser for a brand event.',
    url: 'https://www.facebook.com/share/r/1E3ErD2Pzy/',
  },
];

// Content Master Plan — aggregated from the live team sheet (names and unreleased campaigns removed)
const opsStats = [
  { value: '817', label: 'Assets planned in 2026' },
  { value: '707', label: 'Design & edit tasks tracked' },
  { value: '4', label: 'Channels: TH · MY · KH · Ads' },
  { value: '7+', label: 'Designers & editors on one board' },
];

const assetMix = [
  { label: 'Statics', value: 605 },
  { label: 'Reels', value: 140 },
  { label: 'Video', value: 45 },
  { label: 'Landing pages', value: 27 },
];

const pillarMix = [
  { label: 'Product', value: 168 },
  { label: 'Event', value: 88 },
  { label: 'Branding', value: 71 },
  { label: 'Store', value: 70 },
  { label: 'Promotion', value: 45 },
  { label: 'Lifestyle', value: 42 },
  { label: 'Education', value: 24 },
  { label: 'Online activity', value: 18 },
];

const opsFlow = [
  { step: 'Plan', detail: 'Monthly project master by market, pillar and asset type' },
  { step: 'Brief', detail: 'Headline, subtext, caption and sizes written per asset' },
  { step: 'Produce', detail: 'Designers and editors pick up tasks with status tracking' },
  { step: 'Review', detail: 'Artwork and final video links checked against the brief' },
  { step: 'Publish', detail: 'Calendar view, asset summary and history log keep everyone in sync' },
];

const skillGroups = [
  {
    title: 'Social Content & Copy',
    items: ['Social Media Content', 'Copywriting TH / EN', 'Captions & Hooks', 'Press Releases', 'Localization JP / EN → TH', 'Content Calendars'],
  },
  {
    title: 'Video & Visual Production',
    items: ['Short-form Video Editing', 'Storyboarding', 'Editor & Designer Briefs', 'On-set Direction', 'Canva', 'Photoshop'],
  },
  {
    title: 'Web, Data & AI Workflow',
    items: ['Landing Pages (HTML / CSS)', 'Registration Forms', 'Google Sheets Dashboards', 'Google Apps Script', 'AI-assisted Content Workflow', 'Cross-team Coordination'],
  },
];

export function App() {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [manualAngle, setManualAngle] = useState<number | null>(null);
  const [autoPatrol, setAutoPatrol] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    // the page scrolls inside #root, so listen in the capture phase
    const onScroll = () => {
      const root = document.getElementById('root');
      const y = Math.max(window.scrollY, root?.scrollTop ?? 0);
      setPastHero(y > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => window.removeEventListener('scroll', onScroll, { capture: true });
  }, []);

  const handleTelemetryUpdate = useCallback((data: TelemetryData) => {
    setTelemetry(data);
  }, []);

  const handleToggleSound = () => {
    sound.enabled = !sound.enabled;
    setSoundEnabled(sound.enabled);
  };

  const handleSectionNavigation = (sectionId: string | null) => {
    if (!sectionId) return;
    setActiveSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black text-white selection:bg-white/20 selection:text-white">
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Background video removed to avoid runtime playback; frames are pre-extracted instead. */}

        <CharacterCanvas
          onTelemetryUpdate={handleTelemetryUpdate}
          manualOverrideAngle={manualAngle}
          autoPatrol={autoPatrol}
        />
        <div style={{ position: 'absolute', inset: 0, zIndex: 6 }} className="bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.02),transparent_35%),linear-gradient(to_bottom,rgba(0,0,0,0.1),rgba(0,0,0,0.5))]" />
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 7, opacity: pastHero ? 1 : 0 }}
          className="bg-[#0b1220]/70 backdrop-blur-[2px] transition-opacity duration-700"
          aria-hidden="true"
        />
      </div>

      <Header
        activeTab={activeSection}
        onSelectTab={handleSectionNavigation}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <div className="relative z-10">
        <section id="hero" className="relative min-h-screen px-4 pb-16 pt-28 sm:px-6 lg:px-10">
          <div className="mx-auto flex max-w-7xl items-center justify-start pt-8">
            <HeroContent
              onOpenResume={() => setActiveModal('resume')}
              onOpenContact={() => setActiveModal('contact')}
              onOpenFeaturedProjects={() => handleSectionNavigation('projects')}
              isDeadzone={telemetry?.isDeadzone}
            />
          </div>
        </section>

        <section id="impact" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">Impact Highlights</p>
              <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Measurable Results & Key Achievements</h2>
            </div>
            <div className="inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#E2E8F0]">
              Performance Snapshot
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {impactStats.map((stat) => (
              <div key={stat.label} className="glass-card rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-md">
                <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 p-2 text-white">
                  <CheckCircle2 size={18} />
                </div>
                <div className="text-3xl font-bold leading-none text-white md:text-4xl">{stat.value}</div>
                <div className="mt-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/75">{stat.label}</div>
                <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0]">{stat.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="glass-card rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">About Me</p>
              <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Professional Overview</h2>
              <p className="mt-5 max-w-2xl text-base leading-8 text-[#E2E8F0]">
                I am Airada Suanjan, a social media and content creator based in Bangkok. At OWNDAYS Thailand I take content from idea to post: planning the monthly calendar, writing copy and briefs, storyboarding Reels, directing shoots and editing short-form video myself.
              </p>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[#E2E8F0]">
                I also built the content system the design and video team works from, and I write press releases, landing pages and sign-up forms. I work in Thai, English and Japanese, and use AI tools to move faster from brief to first draft.
              </p>
            </div>

            <div className="glass-card rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-md">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">
                <Languages size={14} className="text-white" />
                Language Skills
              </div>
              <div className="space-y-4">
                {languageProfiles.map((language) => (
                  <div key={language.name} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-lg font-semibold text-white">{language.name}</span>
                      <span className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-[#E2E8F0]">
                        {language.level}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#E2E8F0]">{language.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="experience" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">Career History</p>
            <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Work Experience Timeline</h2>
          </div>

          <div className="mb-8 rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)] backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">TOEIC Score</p>
                <p className="mt-2 text-2xl font-semibold text-white">855</p>
              </div>
              <div className="max-w-3xl">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">Key Achievement</p>
                <p className="mt-2 text-base leading-7 text-[#E2E8F0]">
                  “Managed creative content strategy and provided event support for 'OWNDAYS meets LingLing Kwong', driving brand exposure and achieving #1 social media engagement compared to industry competitors during the event month.”
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {workExperience.map((role, index) => (
              <div key={role.title} className="relative grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)] backdrop-blur-md sm:p-6 lg:grid-cols-[180px_1fr] lg:items-start">
                <div className="relative flex items-center gap-3 lg:flex-col lg:items-start lg:gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                    <BriefcaseBusiness size={18} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-white/75">{role.period}</div>
                    <div className="mt-2 text-[10px] uppercase tracking-[0.24em] text-[#E2E8F0]">Role {index + 1}</div>
                  </div>
                </div>

                <div>
                  <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-white">{role.title}</h3>
                      <p className="mt-1 text-sm text-white/75">{role.company}</p>
                    </div>
                  </div>

                  <div className="mt-4 text-base leading-7 text-[#E2E8F0]">
                    <p>{role.description}</p>
                    <ul className="list-disc list-inside mt-3 space-y-1 text-sm">
                      {role.results.map((result) => (
                        <li key={result} className="text-[#E2E8F0]">{result}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="projects" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">Featured Work</p>
            <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Campaign Copy & Featured Works</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredProjects.map((project) => (
              <a
                key={project.title}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_18px_40px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/10"
              >
                <div className="relative overflow-hidden border-b border-white/10">
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="mb-4 inline-flex rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E2E8F0]">
                    {project.category}
                  </div>
                  <h3 className="text-xl font-semibold text-white">{project.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#E2E8F0]">{project.description}</p>
                  <div className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                    <span>View Project</span>
                    <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="press" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">PR &amp; Web</p>
            <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Press Releases, Landing Pages &amp; Forms</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {pressAndWeb.map((item) => (
              <a
                key={item.title}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_18px_40px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/10"
              >
                <div className="relative h-44 overflow-hidden border-b border-white/10 bg-[#1e293b]">
                  {item.image ? (
                    <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-center gap-2 bg-gradient-to-br from-[#334155] to-[#0f172a] px-6" aria-hidden="true">
                      {['Full name', 'Phone number', 'Email'].map((f) => (
                        <div key={f} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] text-white/60">{f}</div>
                      ))}
                      <div className="mt-1 w-28 rounded-full bg-white/80 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-black">Register</div>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="mb-3 inline-flex rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E2E8F0]">
                    {item.category}
                  </div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#E2E8F0]">{item.description}</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                    <span>Read Page</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="video" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">Short-form Video</p>
            <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Reels I Edited &amp; Directed</h2>
          </div>

          {[
            {
              heading: 'Edited by Me',
              sub: 'Cut, pacing, text and music: edited end to end.',
              reels: editedReels,
            },
            {
              heading: 'From Storyboard to Final Cut',
              sub: 'I wrote the storyboard, briefed the editor and directed on set.',
              reels: directedReels,
            },
          ].map((group) => (
            <div key={group.heading} className="mb-12 last:mb-0">
              <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                <h3 className="text-xl font-semibold text-white">{group.heading}</h3>
                <p className="text-sm text-[#CBD5E1]">{group.sub}</p>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.reels.map((reel) => (
                  <div key={reel.id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md">
                    <div className="relative mx-auto aspect-[9/16] w-full max-w-[320px] bg-black">
                      <iframe
                        src={reelEmbed(reel.id)}
                        title={reel.title}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full"
                        style={{ border: 'none', overflow: 'hidden' }}
                        scrolling="no"
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>
                    <div className="flex items-start justify-between gap-3 p-5">
                      <div>
                        <h4 className="font-semibold text-white">{reel.title}</h4>
                        <p className="mt-1 text-sm leading-6 text-[#CBD5E1]">{reel.note}</p>
                      </div>
                      <a
                        href={reel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Watch ${reel.title} on Facebook`}
                        className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white hover:text-black"
                      >
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section id="system" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10 max-w-3xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">Case Study · Content Operations</p>
            <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">The Content Master Plan</h2>
            <p className="mt-4 text-base leading-7 text-[#E2E8F0]">
              A Google Sheets system I built so graphic designers and video editors work from one plan. Each asset carries its brief, copy,
              owner and status from planning to publishing, and the dashboard rolls everything up by month, market and pillar.
            </p>
            <p className="mt-2 text-xs text-white/75">The live sheet holds unreleased campaigns, so the numbers below are aggregated and team names are removed.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {opsStats.map((s) => (
              <div key={s.label} className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-md">
                <div className="text-3xl font-bold text-white md:text-4xl">{s.value}</div>
                <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CBD5E1]">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {[
              { title: 'Asset mix, all markets (2026)', rows: assetMix },
              { title: 'Content pillars, Thailand (2026)', rows: pillarMix },
            ].map((chart) => {
              const max = Math.max(...chart.rows.map((r) => r.value));
              return (
                <div key={chart.title} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                  <h3 className="mb-5 text-sm font-semibold text-white">{chart.title}</h3>
                  <div className="space-y-3">
                    {chart.rows.map((r) => (
                      <div key={r.label} className="grid grid-cols-[110px_1fr_44px] items-center gap-3 text-sm">
                        <span className="text-[#E2E8F0]">{r.label}</span>
                        <div className="h-3 rounded-full bg-white/10">
                          <div className="h-3 rounded-full bg-[#AEC6CF]" style={{ width: `${(r.value / max) * 100}%` }} />
                        </div>
                        <span className="text-right font-semibold tabular-nums text-white">{r.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <ol className="mt-6 grid gap-3 md:grid-cols-5">
            {opsFlow.map((f, i) => (
              <li key={f.step} className="rounded-3xl border border-white/10 bg-black/25 p-5 backdrop-blur-md">
                <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/75">Step {i + 1}</div>
                <div className="mt-1 text-lg font-semibold text-white">{f.step}</div>
                <p className="mt-2 text-sm leading-6 text-[#CBD5E1]">{f.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-white/75">Capabilities</p>
            <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Core Skills & Software Tools</h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {skillGroups.map((group) => (
              <div key={group.title} className="glass-card rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">
                  <Wrench size={14} className="text-white" />
                  {group.title}
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span key={item} className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-[#E2E8F0]">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="glass-card rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-md">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">
                <GraduationCap size={14} className="text-white" />
                Education
              </div>
              <h3 className="text-2xl font-semibold text-white">Bachelor of Arts</h3>
              <p className="mt-3 text-base text-[#E2E8F0]">Business Japanese, Faculty of Liberal Arts</p>
              <p className="mt-2 text-sm text-white/75">Panyapiwat Institute of Management | GPA 3.77 | First-Class Honors, Gold Medal</p>
            </div>

            <div className="glass-card rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-md">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">
                <Globe2 size={14} className="text-white" />
                Direct Contact
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <Mail size={18} className="text-white" />
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/75">Email</div>
                    <a href="mailto:airadasua@gmail.com" className="text-sm font-medium text-white hover:text-[#E2E8F0]">
                      airadasua@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <Phone size={18} className="text-white" />
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/75">Phone</div>
                    <a href="tel:+66917109191" className="text-sm font-medium text-white hover:text-[#E2E8F0]">
                      (+66)091-710-9191
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <MapPin size={18} className="text-white" />
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/75">Location</div>
                    <p className="text-sm font-medium text-white">Bangkok, Thailand</p>
                    <p className="text-xs text-white/75">Open to Remote / Hybrid / Onsite</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveModal('contact')}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                <ArrowUpRight size={14} />
                Let&apos;s Talk
              </button>
            </div>
          </div>
        </section>
      </div>

      <MagneticCursor />
      <Modals activeModal={activeModal} onClose={() => setActiveModal(null)} />
    </main>
  );
}

export default App;
