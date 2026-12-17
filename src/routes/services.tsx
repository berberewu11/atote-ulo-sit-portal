import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Search, ArrowRight, ArrowLeft, Phone, Copy, Printer, CheckCircle2, X, ExternalLink } from 'lucide-react';
import { useSite } from '@/components/site-shell';
import { nav, pageHead, text, services, serviceCategories, filterServices, type ServiceItem } from '@/lib/site-data';

export const Route = createFileRoute('/services')({
  head: () => pageHead('Services Directory', 'All public ICT services offered by Atoti Ulo Woreda Innovation & Technology Office — training, e-government, internet, tech support and startups.'),
  component: Services,
});

// ── Category colors ───────────────────────────────────────────────────────────
const CAT_COLORS: Record<string, { c: string; c2: string; t: string }> = {
  training:    { c: '#1F4FB5', c2: '#5C8CF0', t: '#1A3F94' },
  egov:        { c: '#2F8F2A', c2: '#78C93F', t: '#1F6E1C' },
  internet:    { c: '#0E8F7A', c2: '#45C9AE', t: '#0B6B5C' },
  techsupport: { c: '#E0A81C', c2: '#F6D26E', t: '#7A5500' },
  startups:    { c: '#7B4FC4', c2: '#A98BE6', t: '#55338F' },
  procurement: { c: '#D6453D', c2: '#F08A72', t: '#A32D26' },
};
const getCol = (cat: string) => CAT_COLORS[cat] ?? CAT_COLORS['training']!;

// ── Service type → support page query param ───────────────────────────────────
const CAT_TO_SERVICE_TYPE: Record<string, string> = {
  training: 'training', techsupport: 'maintenance', egov: 'software', internet: 'network', startups: 'training',
};

// ── Reading time ──────────────────────────────────────────────────────────────
function readingTime(s: ServiceItem, lang: 'am' | 'en'): number {
  const all = [s.summary[lang], ...(s.about ?? []).map(a => a[lang]), ...(s.benefits ?? []).map(b => b[lang])].join(' ');
  return Math.max(1, Math.ceil(all.length / 350));
}

// ── Detail Modal ──────────────────────────────────────────────────────────────
function ServiceDetailModal({ s, onClose }: { s: ServiceItem; onClose: () => void }) {
  const { t, language } = useSite();
  const lang = language === 'am' ? 'am' : 'en';
  const col = getCol(s.category);
  const [copied, setCopied] = useState(false);
  const idx = services.findIndex(x => x.id === s.id);
  const prev = idx > 0 ? services[idx - 1] : null;
  const next = idx < services.length - 1 ? services[idx + 1] : null;
  const related = services.filter(x => x.id !== s.id && x.category === s.category).slice(0, 2);
  const rt = readingTime(s, lang);
  const serviceType = CAT_TO_SERVICE_TYPE[s.category] ?? 'training';
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { closeRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const gradStyle = { background: `linear-gradient(135deg,${col.c},${col.c2})` } as React.CSSProperties;
  const gradVar = { '--c': col.c, '--c2': col.c2, '--t': col.t } as React.CSSProperties;

  const SectionHead = ({ am, en }: { am: string; en: string }) => (
    <div className="sd-section-head">
      <span className="sd-section-bar" style={gradStyle} />
      <h2 className="sd-section-title">{t(text(am, en, en))}</h2>
    </div>
  );

  return (
    <div className="sd-backdrop" onClick={e => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={t(s.title)}>
      <div className="sd-modal">
        {/* Top bar */}
        <div className="sd-topbar" style={gradStyle} />
        {/* Close */}
        <button ref={closeRef} className="sd-close" onClick={onClose} aria-label={t(text('ዝጋ', 'Close', 'Close'))}><X size={18} /></button>

        <div className="sd-scroll">
          {/* Breadcrumb */}
          <nav className="sd-breadcrumb" aria-label="breadcrumb">
            <Link to="/services" className="sd-breadcrumb-link">{t(text('አገልግሎቶች', 'Services', 'Tajaajila'))}</Link>
            <span> › </span>
            <span>{t(s.title)}</span>
          </nav>

          {/* Hero band */}
          <div className="sd-hero" style={gradStyle}>
            <span className="sd-cat-pill" style={{ background: 'rgba(255,255,255,.22)', color: '#fff' }}>
              {t(serviceCategories.find(c => c.id === s.category)?.label ?? { am: '', en: '', ha: '' })}
            </span>
            <h1 className="sd-hero-h1">{t(s.title)}</h1>
            <p className="sd-hero-sub">{t(s.summary)}</p>
            <span className="sd-read-time">{rt} {t(text('ደቂቃ ንባብ', 'min read', 'min read'))}</span>
          </div>

          <div className="sd-layout">
            {/* Article */}
            <article className="sd-article">

              {/* About */}
              {s.about && <section>
                <SectionHead am="ስለ አገልግሎቱ" en="About this service" />
                {s.about.map((p, i) => <p key={i} className="sd-body-p">{t(p)}</p>)}
              </section>}

              {/* Benefits */}
              {s.benefits && s.benefits.length > 0 && <section>
                <SectionHead am="የሚያገኙት ጥቅም" en="What you get" />
                <div className="sd-benefits-grid">
                  {s.benefits.map((b, i) => (
                    <div key={i} className="sd-benefit-card" style={gradVar}>
                      <span className="sd-benefit-check" style={gradStyle}><CheckCircle2 size={14} color="#fff" /></span>
                      <span>{t(b)}</span>
                    </div>
                  ))}
                </div>
              </section>}

              {/* Audience */}
              {s.audience && s.audience.length > 0 && <section>
                <SectionHead am="ለማን የሚሆን" en="Who it's for" />
                <div className="sd-audience-chips">
                  {s.audience.map((a, i) => <span key={i} className="sd-audience-chip" style={gradVar}>{t(a)}</span>)}
                </div>
              </section>}

              {/* Steps */}
              {s.steps && <section>
                <SectionHead am="እንዴት ይጠይቃሉ" en="How to apply" />
                <div className="sd-timeline">
                  {s.steps.map((step, i) => (
                    <div key={i} className="sd-timeline-item">
                      <span className="sd-timeline-num" style={gradStyle}>{i + 1}</span>
                      <span>{t(step)}</span>
                    </div>
                  ))}
                </div>
              </section>}

              {/* Figures */}
              {s.figures && s.figures.length > 0 && <section>
                <SectionHead am="የ2019 ዕቅድ ቁጥሮች" en="2019 Plan figures" />
                <div className="sd-figures-grid">
                  {s.figures.map((f, i) => (
                    <div key={i} className="sd-figure-card" style={gradVar}>
                      <span className="sd-figure-plan-pill" style={{ background: col.c + '22', color: col.t }}>{t(text('ዕቅድ', 'Plan', 'Karoora'))}</span>
                      <strong className="sd-figure-value" style={{ color: col.c }}>{f.value}</strong>
                      <span className="sd-figure-label">{t(f.label)}</span>
                      {f.quarters && (
                        <div className="sd-mini-chart">
                          {f.quarters.map((v, qi) => {
                            const max = Math.max(...f.quarters!);
                            return (
                              <div key={qi} className="sd-mini-bar-wrap">
                                <div className="sd-mini-bar" style={{ height: `${max ? Math.round(v * 100 / max) : 0}%`, background: `linear-gradient(180deg,${col.c},${col.c2})` }} />
                                <span className="sd-mini-bar-label">{t(text(`${qi + 1}ኛ ሩብ`, `Q${qi + 1}`, `Q${qi + 1}`))}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>}

              {/* FAQ */}
              {s.faq && s.faq.length > 0 && <section>
                <SectionHead am="ተደጋጋሚ ጥያቄዎች" en="Frequently asked questions" />
                <div className="sd-faq">
                  {s.faq.map((f, i) => {
                    const [open, setOpen] = useState(false);
                    return (
                      <div key={i} className={`sd-faq-item${open ? ' sd-faq-open' : ''}`} style={gradVar}>
                        <button className="sd-faq-q" onClick={() => setOpen(v => !v)}>
                          {t(f.q)}
                          <span className="sd-faq-chevron">{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
                        </button>
                        {open && <p className="sd-faq-a">{t(f.a)}</p>}
                      </div>
                    );
                  })}
                </div>
              </section>}

              {/* Related */}
              {related.length > 0 && <section>
                <SectionHead am="ተዛማጅ አገልግሎቶች" en="Related services" />
                <div className="sd-related-grid">
                  {related.map(r => {
                    const rc = getCol(r.category);
                    return (
                      <button key={r.id} className="sd-related-card" style={{ '--c': rc.c, '--c2': rc.c2 } as React.CSSProperties}
                        onClick={() => { window.location.hash = r.id; }}>
                        <span className="sd-related-cat">{t(serviceCategories.find(c => c.id === r.category)?.label ?? { am: '', en: '', ha: '' })}</span>
                        <span className="sd-related-title">{t(r.title)}</span>
                        <ArrowRight size={14} style={{ color: rc.c }} />
                      </button>
                    );
                  })}
                </div>
              </section>}

              {/* Prev / Next */}
              <div className="sd-prev-next">
                {prev ? <button className="sd-nav-btn" onClick={() => { window.location.hash = prev.id; }}><ArrowLeft size={15} />{t(prev.title)}</button> : <span />}
                {next && <button className="sd-nav-btn sd-nav-btn-next" onClick={() => { window.location.hash = next.id; }}>{t(next.title)}<ArrowRight size={15} /></button>}
              </div>

              {/* Plan doc link */}
              <div style={{ marginTop: 12 }}>
                <Link to="/documents" search={{} as any} className="sd-doc-link">
                  <ExternalLink size={14} />{t(text('ዕቅዱን ያውርዱ (ሰነዶች ገጽ)', 'Download the plan (Documents page)', 'Karoora buufadhu'))}
                </Link>
              </div>
            </article>

            {/* Side card */}
            <aside className="sd-side">
              <div className="sd-side-card" style={gradVar}>
                <div className="sd-side-topbar" style={gradStyle} />
                <Link to="/support" search={{ tab: 'support' } as any} className="sd-action-primary" style={gradStyle}>
                  {t(text('አገልግሎቱን ጠይቅ', 'Request this service', 'Tajaajila gaafadhu'))}
                </Link>
                <a href="tel:+251 927 904 461" className="sd-action-secondary" style={gradVar}>
                  <Phone size={15} />+251 927 904 461
                </a>
                <button className="sd-action-secondary" style={gradVar as React.CSSProperties} onClick={copyLink}>
                  <Copy size={15} />
                  {copied ? t(text('ተቀድቷል', 'Copied!', 'Copied!')) : t(text('ሊንኩን ቅዳ', 'Copy link', 'Copy link'))}
                </button>
                <button className="sd-action-secondary" style={gradVar as React.CSSProperties} onClick={() => window.print()}>
                  <Printer size={15} />{t(text('አትም', 'Print', 'Print'))}
                </button>
                <div className="sd-hours">
                  <span className="sd-hours-label">{t(text('የስራ ሰዓት', 'Office hours', "Sa'aatii hojii"))}</span>
                  <span>{t(text('ሰኞ–አርብ 2:30–11:30', 'Mon–Fri 2:30–11:30', 'Wiixata–Jimaata'))}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
function Services() {
  const { t, language } = useSite();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  // Hash-based routing: /services#s1 opens detail modal
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1);
      setDetailId(services.some(s => s.id === h) ? h : null);
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const closeDetail = () => {
    history.pushState('', '', window.location.pathname + window.location.search);
    setDetailId(null);
  };

  const detailService = detailId ? services.find(s => s.id === detailId) ?? null : null;
  const filtered = filterServices(services, query, cat, language);

  return (
    <div className="services-page">
      {/* Detail modal */}
      {detailService && <ServiceDetailModal s={detailService} onClose={closeDetail} />}

      {/* ── Hero ── */}
      <section className="svp-hero">
        <span className="svp-hero-ring" aria-hidden="true" />
        <div className="svp-container">
          <div className="svp-hero-label"><span className="svp-hero-label-line" aria-hidden="true" />{t(text('አቶቲ ኡሎ ወረዳ · ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት', 'Atoti Ulo Woreda · INNOVATION & TECHNOLOGY OFFICE', 'Atoti Ulo Woreda'))}</div>
          <h1 className="svp-hero-h1">{t(nav[6].label)}</h1>
          <p className="svp-hero-sub">{t(text('ጽ/ቤቱ ለዜጎች የሚሰጣቸው ሁሉም አገልግሎቶች።', 'All public services offered by the office.', 'Tajaajila uummataa mara.'))}</p>
        </div>
      </section>
      <div className="svp-accent-bar" aria-hidden="true" />

      {/* ── Body ── */}
      <div className="svp-container svp-body">
        <div className="svp-search-wrap">
          <Search size={17} className="svp-search-icon" aria-hidden="true" />
          <input className="svp-search" placeholder={t(text('ይፈልጉ ለምሳሌ ፓስፖርት፣ ስልጠና…', 'Search e.g. passport, training…', 'Barbaadi…'))} value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="svp-chips">
          {serviceCategories.map(c => (
            <button key={c.id} className={`svp-chip${cat === c.id ? ' svp-chip-active' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{t(c.label)}</button>
          ))}
        </div>
        <p className="svp-count"><span className="svp-count-pill">{filtered.length} {t(text('አገልግሎት(ቶች) ተገኝተዋል', 'service(s) found', 'tajaajila argame'))}</span></p>

        <div className="svp-grid">
          {filtered.length === 0 && <div className="svp-empty">{t(text('ምንም አገልግሎት አልተገኘም።', 'No services found.', 'Tajaajila hin argamne.'))}</div>}
          {filtered.map(s => (
            <article className="svp-card" key={s.id} data-cat={s.category}>
              <button className="svp-card-header" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}>
                <div className="svp-card-content">
                  <span className="svp-cat-pill">{t(serviceCategories.find(c => c.id === s.category)?.label ?? { am: '', en: '', ha: '' })}</span>
                  <h3 className="svp-card-title">{t(s.title)}</h3>
                  <p className="svp-card-desc">{t(s.summary)}</p>
                </div>
                <span className="svp-chevron" aria-hidden="true">{open === s.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span>
              </button>
              {open === s.id && (
                <div className="svp-details">
                  <p>{t(s.details)}</p>
                  <a href={`#${s.id}`} className="svp-view-details-link" onClick={e => { e.preventDefault(); window.location.hash = s.id; }}>
                    {t(text('ዝርዝር ይመልከቱ', 'View details', 'Dabalataa ilaali'))} <ArrowRight size={13} />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="svc-spotlight" style={{ marginTop: 48 }}>
          <article className="svc-spotlight-card">
            <span className="eyebrow">{t(text('አዲስ ተነሳሽነት', 'NEW INITIATIVE', 'Tattaaffii Haaraa'))}</span>
            <h2>{t(text('ዲጂታል ቀበሌ', 'Digital Kebele', 'Digital Kebele'))}</h2>
            <p>{t(text('ሁሉንም ቀበሌ ጽ/ቤቶች ዲጂታል፣ ተገናኝ፣ ወረቀት-አልባ አገልግሎት ለመስጠት አቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት ትልቅ ዕቅድ አለው።', 'The office is rolling out full digital connectivity and paperless service to every kebele office in Atoti Ulo Woreda.', 'Waajjirri hunda kebele keessatti tajaajila dijitaalaa fi paperless baasuuf karoora guddaa qaba.'))}</p>
          </article>
          <article className="svc-spotlight-card">
            <span className="eyebrow">{t(text('አዲስ ተነሳሽነት', 'NEW INITIATIVE', 'Tattaaffii Haaraa'))}</span>
            <h2>{t(text('የወጣቶች ኢኖቬሽን ላብ', 'Youth Innovation Lab', 'Lab Kalaqa Dargaggootaa'))}</h2>
            <p>{t(text("ወጣቶች ሃሳባቸውን ወደ ቴክኖሎጂ ምርት ለመቀየር የሚያስፈልጋቸውን ቦታ፣ ምክርና ትስስር አቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት ያቀርባል።", 'The office provides young innovators with space, mentorship and market linkage to turn ideas into digital products.', "Waajjirri dargaggoo kalaqaa bakka, gorsa fi waldhibdee gabaa kennuuf qophaa'e."))}</p>
          </article>
        </div>
      </div>

      {/* Print stylesheet */}
      <style>{`@media print{.sd-backdrop,.sd-side,.sd-prev-next,.sd-action-primary,.sd-action-secondary,.sd-close,header,footer,nav{display:none!important}.sd-modal{box-shadow:none;border:none}}`}</style>
    </div>
  );
}
