import { useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from './ui/button';
import { useSite } from './site-shell';
import { text } from '@/lib/site-data';

type Result = { type: 'it' | 'spec' | 'job'; reference: string; status: string; created_at: string; name: string; admin_response?: string } | null;

const statusLabel: Record<string, { am: string; en: string; ha: string }> = {
  pending:     text('በመጠባበቅ ላይ',       'Pending',              'Eegamaa'),
  in_progress: text('በሂደት ላይ',          'In Progress',          'Deemaa jira'),
  assigned:    text('ባለሙያ ተመድቧል',      'Technician Assigned',  'Oggeessa Ramadame'),
  scheduled:   text('ቀጠሮ ተይዟል',        'Scheduled',            'Qophaa\'e'),
  prepared:    text('ስፔሲፊኬሽን ተዘጋጅቷል', 'Prepared',             "Qophaa'e"),
  delivered:   text('ተሰጥቷል',           'Delivered',            'Kenname'),
  resolved:    text('ተፈቷል',            'Resolved',             'Furame'),
  received:    text('ደርሷል',            'Received',             'Received'),
  shortlisted: text('ተመርጧል',          'Shortlisted',          'Shortlisted'),
  rejected:    text('አልተመረጠም',        'Rejected',             'Rejected'),
};

const jobStatusColors: Record<string, string> = {
  received: '#1F4FB5', shortlisted: '#2F8F2A', rejected: '#D6453D',
};

export function StatusTracker() {
  const { t } = useSite();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null | 'notfound'>(null);

  // Normalise code: trim whitespace + uppercase so mobile keyboards can't cause mismatches
  const normalise = (s: string) => s.trim().toUpperCase();

  const searchByCode = async (code: string): Promise<boolean> => {
    // Single SECURITY DEFINER RPC — works without service-role key, returns no PII
    const { data } = await (supabase as any)
      .rpc('get_request_status_by_code', { p_code: code });
    if (data?.length) {
      const r = data[0];
      setResult({
        type: r.request_type as 'it' | 'spec',
        reference: r.reference,
        status: r.status,
        created_at: r.updated_at ?? '',
        name: r.request_type === 'it'
          ? t(text('የቴክ ድጋፍ ጥያቄ', 'IT Support Request', 'Gaaffii IT'))
          : t(text('የግዢ ስፔሲፊኬሽን', 'Purchase Specification', 'Specifications')),
        admin_response: r.admin_response ?? '',
      });
      return true;
    }
    return false;
  };

  const searchJob = async (code: string): Promise<boolean> => {
    const { data } = await (supabase as any).rpc('get_job_application_status', { p_code: code });
    if (data?.length) {
      const r = data[0];
      const pos = r.position_am ?? r.position_en ?? code;
      setResult({ type: 'job', reference: r.reference_code, status: r.status, created_at: '', name: pos });
      return true;
    }
    return false;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = normalise(query);
    if (!q) return;
    setLoading(true);
    setResult(null);
    try {
      const isJob = q.startsWith('JOB-');
      const found = isJob ? await searchJob(q) : await searchByCode(q);
      if (!found) setResult('notfound');
    } finally { setLoading(false); }
  };

  return (
    <section className="tracker-section">
      <div className="site-container tracker-inner">
        <span className="eyebrow" style={{ color: 'var(--gold)', justifyContent: 'center', display: 'flex' }}>
          {t(text('ጥያቄ ሁኔታ ክትትል', 'REQUEST STATUS TRACKER', 'Hordoffii Gaaffii'))}
        </span>
        <h2>{t(text('የጥያቄዎን ሁኔታ ያረጋግጡ', 'Check Your Request Status', 'Haala Gaaffii Kee Mirkaneessi'))}</h2>
        <p>{t(text('የማጣቀሻ ቁጥርዎን ይፈልጉ።', 'Enter your reference number to check the latest status.', 'Lakkoofsa gaaffii kee galchi.'))}</p>
        <form className="tracker-form" onSubmit={handleSearch}>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t(text('ለምሳሌ: WERA-2025-… ወይም JOB-2025-…', 'e.g. WERA-2025-… or JOB-2025-…', 'Fkn: WERA-2025-… ykn JOB-2025-…'))}
            required
          />
          <Button disabled={loading} style={{ height: 44, borderRadius: 6 }}>
            <Search size={15} />
            {loading ? t(text('በፍለጋ ላይ…', 'Searching…', 'Barbaadamaa…')) : t(text('ፈልግ', 'Search', 'Barbaadi'))}
          </Button>
        </form>

        {result === 'notfound' && (
          <div className="tracker-result">
            {t(text('ጥያቄ አልተገኘም። ቁጥሩን ያረጋግጡ።', 'No request found. Please check the reference number.', 'Gaaffiin hin argamne. Lakkoofsa mirkaneessi.'))}
          </div>
        )}
        {result && result !== 'notfound' && (
          <div className="tracker-result">
            <div><strong>{result.reference}</strong> · {result.name}</div>
            {result.created_at && (
              <div style={{ fontSize: 11, opacity: .7 }}>
                {new Date(result.created_at).toLocaleDateString()} ·{' '}
                {t(result.type === 'it'
                  ? text('የቴክ ድጋፍ ጥያቄ', 'IT Support Request', 'Gaaffii IT')
                  : result.type === 'spec'
                  ? text('የግዢ ስፔሲፊኬሽን', 'Purchase Specification', 'Specifications')
                  : text('የስራ ማመልከቻ', 'Job Application', 'Iyyannoo Hojii'))}
              </div>
            )}
            {result.type === 'job' ? (
              <span className="tracker-status" style={{ background: (jobStatusColors[result.status] ?? '#1F4FB5') + '22', color: jobStatusColors[result.status] ?? '#1F4FB5', fontWeight: 800 }}>
                {t(statusLabel[result.status] ?? text(result.status, result.status, result.status))}
              </span>
            ) : (
              <span className={`tracker-status status-${result.status}`}>
                {t(statusLabel[result.status] ?? text(result.status, result.status, result.status))}
              </span>
            )}
            {result.admin_response && (
              <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 10, background: 'rgba(31,79,181,.07)', borderLeft: '3px solid #1F4FB5', fontSize: '.9rem', color: '#12263F', lineHeight: 1.7 }}>
                <strong style={{ fontSize: '.78rem', color: '#1F4FB5', display: 'block', marginBottom: 3 }}>
                  {t(text('ከቢሮ ምላሽ', 'Office Response', ''))}
                </strong>
                {result.admin_response}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
