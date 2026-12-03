import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, useRef, useEffect, useCallback } from 'react';
import {
  CheckCircle2, Copy, Upload, ArrowLeft,
  ChevronDown, ChevronUp, X,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSite } from '@/components/site-shell';
import { pageHead, text } from '@/lib/site-data';
import { Button } from '@/components/ui/button';
import {
  isClosed, deadlinePill, type VacancyDoc,
  EDU_LEVELS, ALLOWED_TYPES, MAX_SIZE,
} from '@/components/vacancy-apply';

export const Route = createFileRoute('/documents/apply/$id')({
  head: () => pageHead(
    'Apply for Vacancy',
    'Submit your application for a vacancy at Wera Woreda Innovation & Technology Office.',
  ),
  component: ApplyPage,
});

// ─── constants ───────────────────────────────────────────────────────────────
const EXTRA_TYPES = [
  'application/pdf', 'image/jpeg', 'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const DRAFT_KEY = (id: string) => `vap_draft_${id}`;

function saveDraft(id: string, fd: FormData) {
  try {
    const obj: Record<string, string> = {};
    fd.forEach((v, k) => { if (typeof v === 'string') obj[k] = v; });
    sessionStorage.setItem(DRAFT_KEY(id), JSON.stringify(obj));
  } catch {}
}
function loadDraft(id: string): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY(id)) ?? '{}'); } catch { return {}; }
}
function clearDraft(id: string) {
  try { sessionStorage.removeItem(DRAFT_KEY(id)); } catch {}
}

// ─── sub-components (module scope — no hook-in-render violation) ──────────────

function CountedTextarea({
  name, max, placeholder, defaultValue, rows = 4,
}: { name: string; max: number; placeholder: string; defaultValue?: string | undefined; rows?: number }) {
  const [len, setLen] = useState(defaultValue?.length ?? 0);
  return (
    <div style={{ position: 'relative' }}>
      <textarea
        className="vac-field"
        name={name}
        maxLength={max}
        placeholder={placeholder}
        rows={rows}
        defaultValue={defaultValue}
        style={{ resize: 'vertical', minHeight: rows * 22 }}
        onChange={e => setLen(e.target.value.length)}
      />
      <span style={{ position: 'absolute', bottom: 6, right: 10, fontSize: 11, color: '#8A99AB' }}>{len}/{max}</span>
    </div>
  );
}

function SummaryCard({
  vacancy, t, lang, pill,
}: {
  vacancy: VacancyDoc; t: (x: any) => string; lang: 'am' | 'en';
  pill: ReturnType<typeof deadlinePill>;
}) {
  const posTitle = lang === 'am' ? (vacancy.position_am ?? '') : (vacancy.position_en ?? '');
  return (
    <div className="vap-summary-card">
      <div className="vap-summary-topbar" />
      <div className="vap-summary-body">
        <h2 className="vap-summary-title">{posTitle || t(vacancy.title)}</h2>
        <div className="vap-summary-meta">
          {vacancy.positions_count && (
            <span className="vac-pill">
              {vacancy.positions_count} {t(text('ቦታ', 'position(s)', 'bakka'))}
            </span>
          )}
          {vacancy.workplace_am && (
            <span className="vac-pill">
              {lang === 'am' ? vacancy.workplace_am : (vacancy.workplace_en ?? vacancy.workplace_am)}
            </span>
          )}
          {pill && (
            <span className="vac-pill vac-deadline-pill" style={{ background: pill.color, color: pill.textColor }}>
              {pill.label}
            </span>
          )}
        </div>
        {vacancy.deadline && (
          <p className="vap-summary-deadline">
            {t(text('የማብቂያ ቀን', 'Deadline', 'Guyyaa dhuma'))}: {new Date(vacancy.deadline).toLocaleDateString()}
          </p>
        )}
        {(vacancy.requirements_am || vacancy.requirements_en) && (
          <div className="vap-requirements">
            <strong>{t(text('መስፈርቶች', 'Requirements', 'Ulaagaalee'))}</strong>
            <p>{lang === 'am'
              ? (vacancy.requirements_am ?? '')
              : (vacancy.requirements_en ?? vacancy.requirements_am ?? '')}
            </p>
          </div>
        )}
        {/* Checklist */}
        <div className="vap-checklist">
          <strong>{t(text('ምን ያስፈልጋል', 'What you need', ''))}</strong>
          <ul>
            <li>✔ {t(text('ሲቪ (PDF ወይም DOC)', 'CV (PDF or DOC)', ''))}</li>
            <li>☐ {t(text('ሰርተፊኬቶች (አማራጭ)', 'Certificates (optional)', ''))}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function SummaryAccordion({
  vacancy, t, lang,
}: { vacancy: VacancyDoc; t: (x: any) => string; lang: 'am' | 'en' }) {
  const [open, setOpen] = useState(false);
  const pill = deadlinePill(vacancy.deadline, t);
  return (
    <div className="vap-accordion">
      <button
        className="vap-accordion-btn"
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        <span>{t(text('ስለ ክፍት ቦታው', 'About this vacancy', "Waa'ee"))}</span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && <SummaryCard vacancy={vacancy} t={t} lang={lang} pill={pill} />}
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────
function ApplyPage() {
  const { id } = Route.useParams();
  const { t, language } = useSite();
  const lang = language === 'am' ? 'am' : 'en';

  // ── all hooks unconditionally ──────────────────────────────────────────────
  const [vacancy, setVacancy] = useState<VacancyDoc | null | 'loading' | 'notfound'>('loading');
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refCode, setRefCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState('');
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [extraErrors, setExtraErrors] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const cvRef = useRef<HTMLInputElement>(null);
  const extraRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  // Load vacancy
  useEffect(() => {
    (async () => {
      // Try full vacancy query first; fall back to minimal if 400
      let { data, error } = await (supabase as any)
        .from('documents')
        .select('id,title,position_am,position_en,positions_count,requirements_am,requirements_en,workplace_am,workplace_en,deadline,file_url')
        .eq('id', id)
        .eq('type', 'Vacancy')
        .eq('published', true)
        .maybeSingle();
      if (error?.code === 'PGRST204' || error?.message?.includes('column')) {
        // Retry minimal
        ({ data, error } = await (supabase as any)
          .from('documents')
          .select('id,title')
          .eq('id', id)
          .eq('type', 'Vacancy')
          .eq('published', true)
          .maybeSingle());
      }
      setVacancy(data ?? 'notfound');
    })();
  }, [id]);

  // Load draft from sessionStorage
  useEffect(() => {
    setDraft(loadDraft(id));
  }, [id]);

  // Autosave on form change
  const handleFormChange = useCallback(() => {
    if (!formRef.current) return;
    saveDraft(id, new FormData(formRef.current));
  }, [id]);

  // ── file helpers ───────────────────────────────────────────────────────────
  const handleCv = (f: File | null) => {
    if (!f) { setCvFile(null); return; }
    if (!ALLOWED_TYPES.includes(f.type)) {
      setCvError(t(text('PDF ወይም DOC/DOCX ብቻ።', 'Only PDF or DOC/DOCX.', '')));
      return;
    }
    if (f.size > MAX_SIZE) {
      setCvError(t(text('ፋይሉ ከ5 MB ማለፍ የለበትም።', 'File must be under 5 MB.', '')));
      return;
    }
    setCvError(''); setCvFile(f);
  };

  const handleExtra = (files: FileList | null) => {
    if (!files) return;
    const errs: string[] = [];
    const accepted: File[] = [];
    Array.from(files).forEach(f => {
      if (!EXTRA_TYPES.includes(f.type)) {
        errs.push(`${f.name}: ${t(text('PDF ወይም ምስል ብቻ', 'PDF or image only', ''))}`);
      } else if (f.size > MAX_SIZE) {
        errs.push(`${f.name}: ${t(text('ከ5 MB ያነሰ ብቻ', 'Under 5 MB only', ''))}`);
      } else {
        accepted.push(f);
      }
    });
    setExtraErrors(errs);
    setExtraFiles(prev => {
      const combined = [...prev, ...accepted].slice(0, 3);
      return combined;
    });
  };

  const removeExtra = (i: number) => {
    setExtraFiles(prev => prev.filter((_, idx) => idx !== i));
  };

  // ── submit ─────────────────────────────────────────────────────────────────
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypotRef.current?.value) return;
    if (submitted) return;
    if (typeof vacancy !== 'object' || vacancy === null) return;

    const fd = new FormData(e.currentTarget);

    // Client-side validation
    const errs: Record<string, string> = {};
    const trim = (k: string) => String(fd.get(k) ?? '').trim();

    if (!trim('full_name')) errs['full_name'] = t(text('ሙሉ ስም ያስፈልጋል።', 'Full name required.', ''));
    const ph = trim('phone');
    if (!ph.match(/^\+?[0-9 ()-]{9,20}$/)) errs['phone'] = t(text('ትክክለኛ ስልክ ቁጥር ያስፈልጋል።', 'Valid phone required.', ''));
    if (!trim('kebele')) errs['kebele'] = t(text('ቀበሌ ያስፈልጋል።', 'Kebele required.', ''));
    if (!trim('education_level')) errs['education_level'] = t(text('የትምህርት ደረጃ ያስፈልጋል።', 'Education level required.', ''));
    if (!trim('field_of_study')) errs['field_of_study'] = t(text('የትምህርት መስክ ያስፈልጋል።', 'Field of study required.', ''));
    if (!trim('institution')) errs['institution'] = t(text('ተቋም ያስፈልጋል።', 'Institution required.', ''));
    const gradYear = Number(trim('graduation_year'));
    if (!gradYear || gradYear < 1960 || gradYear > new Date().getFullYear() + 1) {
      errs['graduation_year'] = t(text('ትክክለኛ ዓ.ም ያስፈልጋል።', 'Valid graduation year required.', ''));
    }
    const exp = Number(trim('experience_years'));
    if (isNaN(exp) || exp < 0 || exp > 50) errs['experience_years'] = t(text('0–50 ዓመት ያስፈልጋል።', '0–50 years required.', ''));
    if (!trim('experience_summary')) errs['experience_summary'] = t(text('የልምድ ማጠቃለያ ያስፈልጋል።', 'Experience summary required.', ''));
    if (!cvFile) errs['cv'] = t(text('ሲቪ ያስፈልጋል።', 'CV required.', ''));
    if (!fd.get('consent')) errs['consent'] = t(text('ስምምነቱ ያስፈልጋል።', 'Consent required.', ''));

    if (Object.keys(errs).length) {
      setErrors(errs);
      // Scroll to first error
      setTimeout(() => {
        const first = formRef.current?.querySelector('.vac-field-err, .vac-err');
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
      return;
    }

    setPending(true);
    setSubmitted(true);
    try {
      // Duplicate phone check
      const { data: dup } = await (supabase as any)
        .from('job_applications')
        .select('id')
        .eq('document_id', vacancy.id)
        .eq('phone', ph)
        .limit(1);
      if (dup?.length) {
        setErrors({ phone: t(text('ይህ ስልክ ቁጥር አስቀድሞ ተመዝግቧል።', 'This phone is already registered for this vacancy.', '')) });
        setPending(false); setSubmitted(false); return;
      }

      // Upload CV
      const cvExt = cvFile!.name.split('.').pop()?.toLowerCase() ?? 'pdf';
      const cvPath = `applications/${vacancy.id}/${crypto.randomUUID()}.${cvExt}`;
      const { error: cvErr } = await (supabase as any)
        .storage.from('applications')
        .upload(cvPath, cvFile!, { contentType: cvFile!.type, upsert: false });
      if (cvErr) throw new Error(cvErr.message);

      // Upload extra files
      const extraPaths: string[] = [];
      for (const f of extraFiles) {
        const ext = f.name.split('.').pop()?.toLowerCase() ?? 'pdf';
        const p = `applications/${vacancy.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await (supabase as any)
          .storage.from('applications')
          .upload(p, f, { contentType: f.type, upsert: false });
        if (upErr) throw new Error(upErr.message);
        extraPaths.push(p);
      }

      const ref = `JOB-${new Date().getUTCFullYear()}-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
      const { error } = await (supabase as any).from('job_applications').insert({
        reference_code: ref,
        document_id: vacancy.id,
        full_name: trim('full_name'),
        phone: ph,
        email: trim('email') || null,
        education_level: trim('education_level'),
        field_of_study: trim('field_of_study'),
        experience_years: exp,
        note: trim('cover_note') || null,
        cv_path: cvPath,
        consent: true,
        status: 'received',
        // Extended fields
        gender: trim('gender') || null,
        birth_date: trim('birth_date') || null,
        phone_alt: trim('phone_alt') || null,
        address: trim('address') || null,
        kebele: trim('kebele') || null,
        institution: trim('institution'),
        graduation_year: gradYear,
        gpa: trim('gpa') || null,
        current_employer: trim('current_employer') || null,
        current_position: trim('current_position') || null,
        experience_summary: trim('experience_summary'),
        skills: trim('skills') || null,
        languages: trim('languages') || null,
        extra_files: extraPaths.length ? extraPaths : null,
        how_heard: trim('how_heard') || null,
      });
      if (error) throw new Error(error.message);

      clearDraft(id);
      setRefCode(ref);
      setStep('success');
    } catch (err: unknown) {
      setErrors({ _: err instanceof Error ? err.message : String(err) });
      setSubmitted(false);
    } finally {
      setPending(false);
    }
  };

  // ── early returns (all hooks above) ───────────────────────────────────────
  if (vacancy === 'loading') {
    return (
      <div className="vap-page">
        <div className="vap-hero" style={{ background: 'linear-gradient(135deg,#D6453D,#F08A72)' }}>
          <div className="site-container">
            <div className="vap-skeleton" style={{ height: 20, width: '30%', marginBottom: 10 }} />
            <div className="vap-skeleton vap-skeleton-h1" />
          </div>
        </div>
        <div className="site-container vap-loading">
          {t(text('እየተጫነ ነው…', 'Loading…', "Fe'amaa…"))}
        </div>
      </div>
    );
  }

  if (vacancy === 'notfound' || vacancy === null) {
    return (
      <div className="vap-page">
        <div className="site-container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <p style={{ fontSize: '1.1rem', color: '#4F6075', marginBottom: 20 }}>
            {t(text('ክፍት ቦታ አልተገኘም ወይም ተዘግቷል።', 'Vacancy not found or already closed.', ''))}
          </p>
          <Link to="/documents" search={{ tab: 'Vacancy' } as any} className="vap-back-link">
            <ArrowLeft size={15} />
            {t(text('ወደ ሰነዶች ተመለስ', 'Back to Documents', ''))}
          </Link>
        </div>
      </div>
    );
  }

  const closed = isClosed(vacancy.deadline);
  const pill = deadlinePill(vacancy.deadline, t);
  const posTitle = lang === 'am'
    ? (vacancy.position_am || t(vacancy.title))
    : (vacancy.position_en || t(vacancy.title));

  if (closed) {
    return (
      <div className="vap-page">
        <div className="vap-hero" style={{ background: 'linear-gradient(135deg,#8A99AB,#aabbcc)' }}>
          <div className="site-container">
            <nav className="vap-breadcrumb">
              <Link to="/documents" search={{} as any}>{t(text('ሰነዶች', 'Documents', ''))}</Link> ›{' '}
              <Link to="/documents" search={{ tab: 'Vacancy' } as any}>{t(text('ክፍት ቦታ', 'Vacancy', ''))}</Link> › {posTitle}
            </nav>
            <h1 className="vap-hero-h1">{posTitle}</h1>
            <span className="vac-pill" style={{ background: '#8A99AB', color: '#fff' }}>
              {t(text('ተዘግቷል', 'Closed', 'Cufame'))}
            </span>
          </div>
        </div>
        <div className="site-container" style={{ padding: '40px 20px', textAlign: 'center' }}>
          <p style={{ color: '#4F6075', fontSize: '1rem', marginBottom: 20 }}>
            {t(text('ይህ ቦታ አልሞ ተዘግቷል።', 'This vacancy is closed.', ''))}
          </p>
          <Link to="/documents" search={{ tab: 'Vacancy' } as any} className="vap-back-link">
            <ArrowLeft size={15} />
            {t(text('ወደ ሰነዶች ተመለስ', 'Back to Documents', ''))}
          </Link>
        </div>
      </div>
    );
  }

  // ── open vacancy ──────────────────────────────────────────────────────────
  const edu = [...EDU_LEVELS, { v: 'doctorate', am: 'ዶክትሬት', en: 'Doctorate' }];

  return (
    <div className="vap-page">
      {/* Hero */}
      <div className="vap-hero" style={{ background: 'linear-gradient(135deg,#D6453D,#F08A72)' }}>
        <div className="site-container">
          <nav className="vap-breadcrumb">
            <Link to="/documents" search={{} as any}>{t(text('ሰነዶች', 'Documents', ''))}</Link> ›{' '}
            <Link to="/documents" search={{ tab: 'Vacancy' } as any}>{t(text('ክፍት ቦታ', 'Vacancy', ''))}</Link> › {posTitle}
          </nav>
          <h1 className="vap-hero-h1">{posTitle}</h1>
          <div className="vap-hero-meta">
            {pill && (
              <span className="vac-pill" style={{ background: pill.color, color: pill.textColor, fontWeight: 800 }}>
                {pill.label}
              </span>
            )}
            {vacancy.workplace_am && (
              <span className="vac-pill" style={{ background: 'rgba(255,255,255,.18)', color: '#fff' }}>
                {lang === 'am' ? vacancy.workplace_am : (vacancy.workplace_en ?? vacancy.workplace_am)}
              </span>
            )}
            {vacancy.positions_count && (
              <span className="vac-pill" style={{ background: 'rgba(255,255,255,.18)', color: '#fff' }}>
                {vacancy.positions_count} {t(text('ቦታ', 'position(s)', ''))}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="vap-accent-bar" />

      {/* Back link */}
      <div className="site-container vap-back-row">
        <Link to="/documents" search={{ tab: 'Vacancy' } as any} className="vap-back-link">
          <ArrowLeft size={15} />
          {t(text('ወደ ሰነዶች ተመለስ', 'Back to Documents', ''))}
        </Link>
      </div>

      {/* Mobile accordion */}
      <div className="vap-mobile-summary site-container">
        <SummaryAccordion vacancy={vacancy} t={t} lang={lang} />
      </div>

      {/* Two-column layout */}
      <div className="site-container vap-layout">
        <aside className="vap-aside">
          <SummaryCard vacancy={vacancy} t={t} lang={lang} pill={pill} />
        </aside>

        <div className="vap-form-col">
          {step === 'success' ? (
            /* ── Success ── */
            <div className="vap-success-card">
              <CheckCircle2 size={60} style={{ color: '#2F8F2A' }} />
              <h2 className="vap-success-title">
                {t(text('ማመልከቻዎ ደርሷል!', 'Application received!', "Iyyannoon siif ga'e!"))}
              </h2>
              <p className="vap-success-sub">
                {t(text(
                  'ማመልከቻዎ ደርሷል። በማጣቀሻ ቁጥሩ ሁኔታውን ይከታተሉ።',
                  'Your application has been received. Use the reference code below to track its status.',
                  '',
                ))}
              </p>
              <div className="vac-ref-box">
                <strong>{refCode}</strong>
                <button
                  className="vac-copy-btn"
                  onClick={async () => {
                    await navigator.clipboard.writeText(refCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  <Copy size={14} />
                  {copied ? t(text('ተቀድቷል', 'Copied!', '')) : t(text('ቅዳ', 'Copy', ''))}
                </button>
              </div>
              <Link to="/" className="vap-track-btn" style={{ background: 'linear-gradient(135deg,#2F8F2A,#5DB02E)', color: '#fff' }}>
                {t(text('ሁኔታ ይከታተሉ', 'Track status', ''))}
              </Link>
              <Link to="/documents" search={{ tab: 'Vacancy' } as any} className="vap-back-link" style={{ marginTop: 10 }}>
                <ArrowLeft size={14} />
                {t(text('ወደ ሰነዶች ተመለስ', 'Back to Documents', ''))}
              </Link>
            </div>
          ) : (
            /* ── Form ── */
            <div className="vap-form-card">
              <div className="vap-form-topbar" />
              <h2 className="vap-form-heading">{t(text('ማመልከቻ', 'Application Form', ''))}</h2>

              <form
                ref={formRef}
                className="vap-form-body"
                onSubmit={submit}
                onChange={handleFormChange}
                noValidate
              >
                {/* Honeypot */}
                <input ref={honeypotRef} name="website" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

                {/* ── Section 1: Personal ── */}
                <div className="vap-section">
                  <h3 className="vap-section-heading">
                    <span className="vap-section-num">1</span>
                    {t(text('የግል መረጃ', 'Personal Information', ''))}
                  </h3>
                  <div className="vap-grid">
                    <label className="vac-label vap-span2">
                      {t(text('ሙሉ ስም', 'Full name', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['full_name'] ? ' vac-field-err' : ''}`}
                        name="full_name"
                        minLength={2} maxLength={120}
                        defaultValue={draft['full_name']}
                        required
                      />
                      {errors['full_name'] && <span className="vac-err">{errors['full_name']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('ፆታ', 'Gender', ''))}
                      <select className="vac-field" name="gender" defaultValue={draft['gender'] ?? ''}>
                        <option value="">{t(text('ይምረጡ', 'Select', ''))}</option>
                        <option value="male">{t(text('ወንድ', 'Male', ''))}</option>
                        <option value="female">{t(text('ሴት', 'Female', ''))}</option>
                        <option value="other">{t(text('ሌላ', 'Other', ''))}</option>
                      </select>
                    </label>

                    <label className="vac-label">
                      {t(text('የትውልድ ቀን', 'Date of birth', ''))}
                      <input className="vac-field" name="birth_date" type="date"
                        defaultValue={draft['birth_date']} />
                    </label>

                    <label className="vac-label">
                      {t(text('ስልክ ቁጥር', 'Phone number', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['phone'] ? ' vac-field-err' : ''}`}
                        name="phone" type="tel" placeholder="+251…"
                        defaultValue={draft['phone']}
                        required
                      />
                      {errors['phone'] && <span className="vac-err">{errors['phone']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('ሌላ ስልክ', 'Alternative phone', ''))}
                      <input className="vac-field" name="phone_alt" type="tel"
                        defaultValue={draft['phone_alt']} />
                    </label>

                    <label className="vac-label">
                      {t(text('ኢሜይል', 'Email', ''))}
                      <input className="vac-field" name="email" type="email"
                        defaultValue={draft['email']} />
                    </label>

                    <label className="vac-label">
                      {t(text('ወረዳ / ዞን', 'Woreda / Zone', ''))}
                      <input className="vac-field" name="address"
                        defaultValue={draft['address']} />
                    </label>

                    <label className="vac-label">
                      {t(text('ቀበሌ', 'Kebele', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['kebele'] ? ' vac-field-err' : ''}`}
                        name="kebele"
                        defaultValue={draft['kebele']}
                        required
                      />
                      {errors['kebele'] && <span className="vac-err">{errors['kebele']}</span>}
                    </label>
                  </div>
                </div>

                {/* ── Section 2: Education ── */}
                <div className="vap-section">
                  <h3 className="vap-section-heading">
                    <span className="vap-section-num">2</span>
                    {t(text('ትምህርት', 'Education', ''))}
                  </h3>
                  <div className="vap-grid">
                    <label className="vac-label">
                      {t(text('የትምህርት ደረጃ', 'Education level', ''))} <span className="vac-req">*</span>
                      <select
                        className={`vac-field${errors['education_level'] ? ' vac-field-err' : ''}`}
                        name="education_level"
                        defaultValue={draft['education_level'] ?? ''}
                        required
                      >
                        <option value="" disabled>{t(text('ይምረጡ', 'Select', ''))}</option>
                        {edu.map(e => (
                          <option key={e.v} value={e.v}>{lang === 'am' ? e.am : e.en}</option>
                        ))}
                      </select>
                      {errors['education_level'] && <span className="vac-err">{errors['education_level']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('የትምህርት መስክ', 'Field of study', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['field_of_study'] ? ' vac-field-err' : ''}`}
                        name="field_of_study"
                        defaultValue={draft['field_of_study']}
                        required
                      />
                      {errors['field_of_study'] && <span className="vac-err">{errors['field_of_study']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('ተቋም', 'Institution', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['institution'] ? ' vac-field-err' : ''}`}
                        name="institution"
                        defaultValue={draft['institution']}
                        required
                      />
                      {errors['institution'] && <span className="vac-err">{errors['institution']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('የምረቃ ዓ.ም', 'Graduation year', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['graduation_year'] ? ' vac-field-err' : ''}`}
                        name="graduation_year" type="number"
                        min={1960} max={new Date().getFullYear() + 1}
                        defaultValue={draft['graduation_year']}
                        required
                      />
                      {errors['graduation_year'] && <span className="vac-err">{errors['graduation_year']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('GPA/CGPA (አማራጭ)', 'GPA/CGPA (optional)', ''))}
                      <input className="vac-field" name="gpa" type="text" maxLength={10}
                        defaultValue={draft['gpa']} />
                    </label>
                  </div>
                </div>

                {/* ── Section 3: Experience ── */}
                <div className="vap-section">
                  <h3 className="vap-section-heading">
                    <span className="vap-section-num">3</span>
                    {t(text('የስራ ልምድ', 'Work Experience', ''))}
                  </h3>
                  <div className="vap-grid">
                    <label className="vac-label">
                      {t(text('ጠቅላላ ልምድ (ዓ.ም)', 'Total experience (years)', ''))} <span className="vac-req">*</span>
                      <input
                        className={`vac-field${errors['experience_years'] ? ' vac-field-err' : ''}`}
                        name="experience_years" type="number" min={0} max={50}
                        defaultValue={draft['experience_years']}
                        required
                      />
                      {errors['experience_years'] && <span className="vac-err">{errors['experience_years']}</span>}
                    </label>

                    <label className="vac-label">
                      {t(text('አሁን / የመጨረሻ ቀጣሪ', 'Current / Last employer', ''))}
                      <input className="vac-field" name="current_employer"
                        defaultValue={draft['current_employer']} />
                    </label>

                    <label className="vac-label">
                      {t(text('አሁን / የመጨረሻ ቦታ', 'Current / Last position', ''))}
                      <input className="vac-field" name="current_position"
                        defaultValue={draft['current_position']} />
                    </label>

                    <label className="vac-label">
                      {t(text('ቋንቋዎች (አማራጭ)', 'Languages (optional)', ''))}
                      <input className="vac-field" name="languages" maxLength={200}
                        defaultValue={draft['languages']} />
                    </label>

                    <label className="vac-label vap-span2">
                      {t(text('የልምድ ማጠቃለያ (≤1000 ቁምፊ)', 'Experience summary (≤1000 chars)', ''))} <span className="vac-req">*</span>
                      <CountedTextarea
                        name="experience_summary"
                        max={1000}
                        rows={5}
                        placeholder={t(text('ተሞክሮዎን ያጠቃልሉ…', 'Summarize your experience…', ''))}
                        defaultValue={draft['experience_summary']}
                      />
                      {errors['experience_summary'] && <span className="vac-err">{errors['experience_summary']}</span>}
                    </label>

                    <label className="vac-label vap-span2">
                      {t(text('ቁልፍ ክህሎቶች (አማራጭ, ≤300 ቁምፊ)', 'Key skills (optional, ≤300 chars)', ''))}
                      <CountedTextarea
                        name="skills" max={300} rows={3}
                        placeholder={t(text('ለምሳሌ፦ Python, MS Office, አስተዳደር…', 'e.g. Python, MS Office, Management…', ''))}
                        defaultValue={draft['skills']}
                      />
                    </label>
                  </div>
                </div>

                {/* ── Section 4: Documents ── */}
                <div className="vap-section">
                  <h3 className="vap-section-heading">
                    <span className="vap-section-num">4</span>
                    {t(text('ሰነዶች', 'Documents', ''))}
                  </h3>
                  <div className="vap-grid">
                    <label className="vac-label vap-span2">
                      {t(text('ሲቪ (PDF/DOC, ≤5 MB)', 'CV (PDF/DOC, ≤5 MB)', ''))} <span className="vac-req">*</span>
                      <div className="vac-file-row">
                        <Button type="button" variant="outline" size="sm" onClick={() => cvRef.current?.click()}>
                          <Upload size={14} />{t(text('ፋይል ምረጥ', 'Choose file', ''))}
                        </Button>
                        {cvFile && (
                          <span className="vac-file-name">
                            {cvFile.name} ({(cvFile.size / 1024).toFixed(0)} KB)
                            <button type="button" onClick={() => setCvFile(null)} style={{ marginLeft: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#D6453D' }}>✕</button>
                          </span>
                        )}
                        <input
                          ref={cvRef} type="file"
                          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          style={{ display: 'none' }}
                          onChange={e => handleCv(e.target.files?.[0] ?? null)}
                        />
                      </div>
                      {(cvError || errors['cv']) && <span className="vac-err">{cvError || errors['cv']}</span>}
                    </label>

                    <label className="vac-label vap-span2">
                      {t(text('ተጨማሪ ሰነዶች (አማራጭ፣ PDF/JPG/PNG, ≤5 MB, እስከ 3)', 'Extra documents (optional, PDF/JPG/PNG, ≤5 MB, up to 3)', ''))}
                      <div className="vac-file-row">
                        <Button
                          type="button" variant="outline" size="sm"
                          disabled={extraFiles.length >= 3}
                          onClick={() => extraRef.current?.click()}
                        >
                          <Upload size={14} />{t(text('ፋይሎች ምረጥ', 'Choose files', ''))}
                        </Button>
                        <input
                          ref={extraRef} type="file" multiple
                          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                          style={{ display: 'none' }}
                          onChange={e => handleExtra(e.target.files)}
                        />
                      </div>
                      {extraFiles.length > 0 && (
                        <ul className="vap-extra-list">
                          {extraFiles.map((f, i) => (
                            <li key={i} className="vap-extra-item">
                              <span>{f.name} ({(f.size / 1024).toFixed(0)} KB)</span>
                              <button type="button" className="vap-extra-remove" onClick={() => removeExtra(i)}>
                                <X size={12} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      {extraErrors.map((e, i) => <span key={i} className="vac-err">{e}</span>)}
                    </label>
                  </div>
                </div>

                {/* ── Section 5: Extra ── */}
                <div className="vap-section">
                  <h3 className="vap-section-heading">
                    <span className="vap-section-num">5</span>
                    {t(text('ተጨማሪ', 'Additional', ''))}
                  </h3>
                  <div className="vap-grid">
                    <label className="vac-label vap-span2">
                      {t(text('የሽፋን ደብዳቤ (አማራጭ, ≤500 ቁምፊ)', 'Cover note (optional, ≤500 chars)', ''))}
                      <CountedTextarea
                        name="cover_note" max={500} rows={4}
                        placeholder={t(text('ስለ ራስዎ አጭር ማብራሪያ…', 'Brief note about yourself…', ''))}
                        defaultValue={draft['cover_note']}
                      />
                    </label>

                    <label className="vac-label">
                      {t(text('እንዴት ሰሙ?', 'How did you hear about this?', ''))}
                      <select className="vac-field" name="how_heard" defaultValue={draft['how_heard'] ?? ''}>
                        <option value="">{t(text('ይምረጡ', 'Select', ''))}</option>
                        <option value="website">{t(text('ድህረ ገጽ', 'Website', ''))}</option>
                        <option value="social">{t(text('ሶሻል ሚዲያ', 'Social media', ''))}</option>
                        <option value="friend">{t(text('ጓደኛ / ዘመድ', 'Friend / Referral', ''))}</option>
                        <option value="notice">{t(text('ማስታወቂያ ሰሌዳ', 'Notice board', ''))}</option>
                        <option value="other">{t(text('ሌላ', 'Other', ''))}</option>
                      </select>
                    </label>

                    <label className="vac-consent-row vap-span2">
                      <input type="checkbox" name="consent" required />
                      <span>
                        {t(text(
                          'መረጃዬ ለስራ ቅጥር ብቻ እንዲውል እስማማለሁ',
                          'I consent to my data being used only for recruitment purposes',
                          '',
                        ))}
                      </span>
                      {errors['consent'] && <span className="vac-err">{errors['consent']}</span>}
                    </label>
                  </div>
                </div>

                {errors['_'] && (
                  <p className="vac-err" style={{ padding: '0 28px 10px' }}>{errors['_']}</p>
                )}

                {/* Sticky submit bar */}
                <div className="vap-sticky-submit">
                  <Button
                    type="submit"
                    disabled={pending}
                    className="vap-submit-btn"
                    style={{ background: 'linear-gradient(135deg,#D6453D,#F08A72)', color: '#fff', border: 'none' }}
                  >
                    {pending
                      ? t(text('እየተላከ ነው…', 'Submitting…', ''))
                      : t(text('አመልክት', 'Submit Application', ''))}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
