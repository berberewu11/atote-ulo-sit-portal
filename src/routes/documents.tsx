import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { useSite } from '@/components/site-shell';
import { PageIntro, DocumentRows } from '@/components/content';
import { Button } from '@/components/ui/button';
import { nav, pageHead, text, documentTypes, type DocItem } from '@/lib/site-data';
import { supabase } from '@/integrations/supabase/client';
import { isClosed, deadlinePill, type VacancyDoc } from '@/components/vacancy-apply';

export const Route = createFileRoute('/documents')({
  head: () => pageHead('Documents & Resources', 'Download ICT policies, plans, tenders and reports from Wera Woreda Innovation & Technology Office.'),
  validateSearch: (s: Record<string, unknown>) => ({
    tab: typeof s['tab'] === 'string' ? s['tab'] : undefined,
  }),
  component: Documents,
});

type VacancyState = 'open' | 'closed' | 'all';

function VacancyCard({ doc, t, language }: { doc: DocItem & VacancyDoc; t: (x: any) => string; language: string }) {
  const closed = isClosed(doc.deadline);
  const pill = deadlinePill(doc.deadline, t);
  const lang = language === 'am' ? 'am' : 'en';

  return (
    <div className="vacancy-card">
      <div className="vacancy-card-top">
        <div className="vacancy-card-info">
          <span className="document-icon vac-doc-icon"><span style={{ fontSize: 11, fontWeight: 800, color: '#fff' }}>JOB</span></span>
          <div>
            <span className="eyebrow" style={{ color: '#D6453D' }}>{t(documentTypes['Vacancy'])}</span>
            <h3 className="vacancy-card-title">
              {lang === 'am' ? (doc.position_am ?? t(doc.title)) : (doc.position_en ?? t(doc.title))}
            </h3>
            <div className="vacancy-card-meta">
              {doc.positions_count && <span className="vac-pill">{doc.positions_count} {t(text('ቦታ', 'position(s)', 'bakka'))}</span>}
              {doc.workplace_am && <span className="vac-pill">{lang === 'am' ? doc.workplace_am : (doc.workplace_en ?? doc.workplace_am)}</span>}
              {pill && <span className="vac-pill vac-deadline-pill" style={{ background: pill.color, color: pill.textColor }}>{pill.label}</span>}
            </div>
            {doc.deadline && <p style={{ fontSize: 11, color: '#8A99AB', marginTop: 4 }}>{t(text('የማብቂያ ቀን', 'Deadline', 'Guyyaa dhuma'))}: {new Date(doc.deadline).toLocaleDateString()}</p>}
          </div>
        </div>
      </div>
      <div className="vacancy-card-actions">
        {doc.fileUrl && (
          <Button variant="outline" size="sm" onClick={() => { const a = document.createElement('a'); a.href = doc.fileUrl!; a.download = `vacancy-${doc.id}.pdf`; a.target = '_blank'; a.click(); }}>
            {t(text('አውርድ', 'Download', 'Buufadhu'))}
          </Button>
        )}
        {closed ? (
          <Button size="sm" disabled style={{ background: '#DDE7D6', color: '#8A99AB', border: 'none', fontWeight: 700 }}>
            {t(text('ተዘግቷል', 'Closed', 'Cufame'))}
          </Button>
        ) : (
          <Link
            to="/apply-job/$id"
            params={{ id: doc.id }}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 36, padding: '0 16px', borderRadius: 10, background: 'linear-gradient(135deg,#D6453D,#F08A72)', color: '#fff', fontWeight: 700, fontSize: '.9rem', textDecoration: 'none' }}
          >
            {t(text('አመልክት', 'Apply', 'Iyyadi'))}
          </Link>
        )}
      </div>
    </div>
  );
}

function Documents() {
  const { t, docs, language } = useSite();
  const { tab } = Route.useSearch();
  const [typeFilter, setTypeFilter] = useState(tab ?? 'all');
  const [vacancyState, setVacancyState] = useState<VacancyState>('open');
  const [vacancyDocs, setVacancyDocs] = useState<(DocItem & Partial<VacancyDoc>)[]>([]);

  const tenderTypes = ['Tender', 'Vacancy'];

  // Sync tab from search param on mount / when it changes
  useEffect(() => {
    if (tab) setTypeFilter(tab);
  }, [tab]);

  // Fetch extended vacancy data from Supabase when vacancy tab is active
  useEffect(() => {
    if (typeFilter !== 'Vacancy') return;
    (async () => {
      const { data } = await (supabase as any)
        .from('documents')
        .select('id,position_am,position_en,positions_count,requirements_am,requirements_en,workplace_am,workplace_en,deadline,apply_email')
        .eq('type', 'Vacancy')
        .eq('published', true);
      if (data) setVacancyDocs(data);
    })();
  }, [typeFilter]);

  const filtered = typeFilter === 'all' ? docs : docs.filter(d => d.type === typeFilter);

  // Merge vacancy extra fields
  const vacanciesWithMeta = filtered.map(d => {
    const extra = vacancyDocs.find(v => v.id === d.id);
    return extra ? { ...d, ...extra } : d;
  }) as (DocItem & Partial<VacancyDoc>)[];

  // Filter by open/closed for vacancy tab
  const displayDocs = typeFilter === 'Vacancy'
    ? vacanciesWithMeta.filter(d => {
        const closed = isClosed((d as any).deadline);
        if (vacancyState === 'open') return !closed;
        if (vacancyState === 'closed') return closed;
        return true;
      })
    : vacanciesWithMeta;

  return (
    <div className="documents-page">
      <PageIntro
        eyebrow={t(text('የመረጃ ማዕከል', 'RESOURCE CENTER', 'Odeeffannoo Giddugala'))}
        title={t(nav[3].label)}
        description={t(text('መመሪያዎች፣ ጨረታዎች፣ ሪፖርቶችና ቅጾች።', 'Guidelines, tenders, reports and forms.', 'Qajeelfama, birrii, gabaasa fi unka.'))}
      />
      <div className="site-container page-body">
        {/* Category tabs */}
        <div className="filter-tabs" style={{ marginBottom: 20 }}>
          <Button variant={typeFilter === 'all' ? 'default' : 'ghost'} onClick={() => setTypeFilter('all')}>{t(text('ሁሉም', 'All', 'Mara'))}</Button>
          {Object.entries(documentTypes).map(([key, label]) => (
            <Button key={key} variant={typeFilter === key ? 'default' : 'ghost'} className={tenderTypes.includes(key) ? 'tender-tab-btn' : ''} onClick={() => setTypeFilter(key)}>
              {t(label)}{tenderTypes.includes(key) && <span className="tender-badge">{t(text('አዲስ', 'New', 'Haaraa'))}</span>}
            </Button>
          ))}
        </div>

        {/* Vacancy state chips */}
        {typeFilter === 'Vacancy' && (
          <div className="filter-tabs" style={{ marginBottom: 16, gap: 8 }}>
            {(['open', 'closed', 'all'] as VacancyState[]).map(s => (
              <Button key={s} size="sm" variant={vacancyState === s ? 'default' : 'ghost'} onClick={() => setVacancyState(s)}>
                {s === 'open' ? t(text('ክፍት', 'Open', 'Banaa')) : s === 'closed' ? t(text('ተዘግቷል', 'Closed', 'Cufame')) : t(text('ሁሉም', 'All', 'Mara'))}
              </Button>
            ))}
          </div>
        )}

        {tenderTypes.includes(typeFilter) && (
          <div className="tender-notice">{t(text('ጨረታዎችና ክፍት የስራ ቦታዎች ለሥራ ፈላጊዎችና ተቋማት ተዘጋጅተዋል።', 'Tenders and vacancies are posted for interested applicants and institutions.', 'Birrii fi hojii banaan dhaabbileef.'))}</div>
        )}

        {/* Vacancy cards or standard rows */}
        {typeFilter === 'Vacancy' ? (
          <div className="vacancy-list">
            {displayDocs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <p style={{ color: '#4F6075', marginBottom: 16 }}>
                  {vacancyState === 'open'
                    ? t(text('በአሁኑ ጊዜ ክፍት የስራ ቦታዎች የሉም። ሲቀርቡ ያስታውቃሉ።', 'No open vacancies at this time. Check back soon.', ''))
                    : t(text('ምንም ቦታ አልተገኘም።', 'No vacancies found.', ''))
                  }
                </p>
                {vacancyState !== 'closed' && (
                  <Link
                    to="/contact"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 10, background: 'linear-gradient(135deg,#D6453D,#F08A72)', color: '#fff', fontWeight: 700, fontSize: '.92rem', textDecoration: 'none' }}
                  >
                    {t(text('ፍላጎትዎን ያሳውቁን', 'Express your interest', ''))}
                  </Link>
                )}
              </div>
            )}
            {displayDocs.map(d => (
              <VacancyCard key={d.id} doc={d as DocItem & VacancyDoc} t={t} language={language} />
            ))}
          </div>
        ) : (
          <DocumentRows items={displayDocs} />
        )}
      </div>
    </div>
  );
}
