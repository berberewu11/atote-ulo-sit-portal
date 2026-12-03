import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Trash2, Save } from 'lucide-react';

// ── IT-request status options ─────────────────────────────────────────────────
const IT_STATUSES = [
  { v: 'pending',     am: 'በመጠባበቅ ላይ',          en: 'Pending' },
  { v: 'in_progress', am: 'በሂደት ላይ',              en: 'In Progress' },
  { v: 'assigned',    am: 'ባለሙያ ተመድቧል',          en: 'Technician Assigned' },
  { v: 'scheduled',   am: 'ቀጠሮ ተይዟል',            en: 'Scheduled' },
  { v: 'resolved',    am: 'ተፈቷል',                 en: 'Resolved' },
] as const;

const QUICK_NOTES = [
  'ባለሙያው ስብሰባ ላይ ስላለ ነገ ጠዋት ይጠብቁን',
  'ባለሙያ ተመድቦ ወደ ቢሮዎ እየመጣ ነው',
  'ጥያቄዎ ተቀብለናል፤ በቅርቡ ምላሽ ይሰጣሉ',
  'ጥያቄዎ በተሳካ ሁኔታ ተፈቷል',
];

function RequestCard({ r, t, onSaved, onDelete, deleting }: {
  r: any; t: (x: any) => string;
  onSaved: () => void;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  const [status, setStatus] = useState<string>(r.status ?? 'pending');
  const [note, setNote] = useState<string>(r.admin_response ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { error } = await (supabase as any)
        .from('service_requests')
        .update({ status, admin_response: note.trim() })
        .eq('id', r.id);
      if (error) throw new Error(error.message);
      toast.success(t(text('ተቀምጧል', 'Saved', 'Kuufame')));
      onSaved();
    } catch { toast.error(t(text('አልተቀመጠም', 'Could not save', 'Hin kuufamne'))); }
    finally { setSaving(false); }
  };

  return (
    <article className="request-row" key={r.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong>{r.reference}</strong>
          <h3 style={{ margin: '4px 0 2px' }}>{r.applicant_name} · {r.institution}</h3>
          <p>{t(serviceTypes[r.service_type as keyof typeof serviceTypes])} · {r.phone}</p>
          <p className="request-description">{r.description}</p>
          <small>{new Date(r.created_at).toLocaleDateString()}</small>
        </div>
        <Button variant="ghost" size="icon" title={t(text('ሰርዝ', 'Delete', 'Haquu'))}
          aria-label={t(text('ጥያቄውን ሰርዝ', 'Delete request', 'Haquu'))}
          disabled={deleting} onClick={() => onDelete(r.id)} style={{ color: '#D6453D' }}>
          <Trash2 size={15} />
        </Button>
      </div>

      {/* Status selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <label style={{ fontSize: '.82rem', fontWeight: 700, color: '#4F6075' }}>
          {t(text('ሁኔታ', 'Status', ''))}
        </label>
        <select className="field spec-status-select" value={status} onChange={e => setStatus(e.target.value)}
          style={{ maxWidth: 220, height: 34, fontSize: '.85rem' }}>
          {IT_STATUSES.map(s => (
            <option key={s.v} value={s.v}>{s.am} / {s.en}</option>
          ))}
        </select>
      </div>

      {/* Quick note chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {QUICK_NOTES.map(qn => (
          <button key={qn} type="button"
            onClick={() => setNote(qn)}
            style={{ fontSize: '.76rem', padding: '3px 10px', borderRadius: 999,
              background: note === qn ? '#1F4FB5' : '#EAF2FF',
              color: note === qn ? '#fff' : '#1F4FB5',
              border: '1px solid #c8daff', cursor: 'pointer', fontFamily: 'inherit' }}>
            {qn}
          </button>
        ))}
      </div>

      {/* Note input + save */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <textarea className="field" rows={2}
          value={note} onChange={e => setNote(e.target.value)}
          placeholder={t(text('ምላሽ ወይም ማስታወሻ ይጻፉ…', 'Write a response note…', ''))}
          style={{ flex: 1, fontSize: '.85rem', resize: 'vertical', minHeight: 54 }} />
        <Button size="sm" disabled={saving} onClick={save} style={{ gap: 5, height: 54, alignSelf: 'stretch' }}>
          <Save size={14} />{saving ? t(text('…', '…', '')) : t(text('አስቀምጥ', 'Save', ''))}
        </Button>
      </div>
    </article>
  );
}
import { Button } from './ui/button';
import { useSite } from './site-shell';
import { supabase } from '@/integrations/supabase/client';
import { getOfficeInbox, resolveRequest } from '@/lib/requests.functions';
import { serviceTypes, electronicsTypes, feedbackCategories } from '@/lib/request-schema';
import { TrainingAdmin } from './training-admin';
import { VideoAdmin } from './video-news';
import { TeamAdmin } from './team-admin';
import { VacancyApplicantsAdmin } from './vacancy-admin';
import { text } from '@/lib/site-data';

// ── Shared delete helper ──────────────────────────────────────────────────────
async function deleteRow(
  table: string,
  id: string,
  confirmMsg: string,
  successMsg: string,
  errorMsg: string,
  onSuccess: () => void,
) {
  if (!window.confirm(confirmMsg)) return;
  const { error } = await (supabase as any).from(table).delete().eq('id', id);
  if (error) {
    toast.error(`${errorMsg}: ${error.message}`);
  } else {
    toast.success(successMsg);
    onSuccess();
  }
}

// ── Vacancy browser (unchanged) ───────────────────────────────────────────────
function VacancyApplicantsBrowser() {
  const { t } = useSite();
  const [docId, setDocId] = useState('');
  const [vacancies, setVacancies] = useState<{ id: string; position_en: string; position_am: string }[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await (supabase as any).from('documents').select('id,position_am,position_en').eq('type', 'Vacancy').eq('published', true);
      setVacancies(data ?? []);
      if (data?.length) setDocId(data[0].id);
    })();
  }, []);
  if (!vacancies.length) return <p className="empty-state">{t(text('ክፍት ቦታዎች የሉም።', 'No vacancies.', ''))}</p>;
  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <select className="field" style={{ maxWidth: 420 }} value={docId} onChange={e => setDocId(e.target.value)}>
          {vacancies.map(v => <option key={v.id} value={v.id}>{v.position_am ?? v.position_en ?? v.id}</option>)}
        </select>
      </div>
      {docId && <VacancyApplicantsAdmin documentId={docId} />}
    </div>
  );
}

// ── Feedback ──────────────────────────────────────────────────────────────────
function FeedbackAdmin() {
  const { t } = useSite();
  const fb = useQuery({
    queryKey: ['public-feedback'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('public_feedback').select('*').order('created_at', { ascending: false }).limit(500);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
    retry: false,
  });

  if (fb.isPending) return <p role="status">{t(text('በመጫን ላይ…', 'Loading…', "Fe'amaa…"))}</p>;
  if (fb.isError)   return <p role="alert">{t(text('አስተያየቶች ሊጫኑ አልቻሉም።', 'Could not load feedback.', "Yaadni hin fe'amne."))}</p>;
  if (!fb.data?.length) return <p className="empty-state">{t(text('አስተያየቶች የሉም።', 'No feedback yet.', 'Yaadni hin jiru.'))}</p>;

  return (
    <div className="inbox-list">
      {fb.data.map((f: any) => (
        <article className="request-row" key={f.id}>
          <div>
            <strong>{t(feedbackCategories[f.category as keyof typeof feedbackCategories] ?? { am: f.category, en: f.category, ha: f.category })}</strong>
            {f.name && <h3>{f.name}{f.phone && ` · ${f.phone}`}</h3>}
            <p className="request-description">{f.message}</p>
            <small>{new Date(f.created_at).toLocaleDateString()}</small>
          </div>
          <div>
            <Button
              variant="ghost" size="icon"
              title={t(text('ሰርዝ', 'Delete', 'Haquu'))}
              aria-label={t(text('አስተያየቱን ሰርዝ', 'Delete feedback', 'Haquu'))}
              onClick={() => deleteRow(
                'public_feedback', f.id,
                t(text('ይህን አስተያየት ለመሰረዝ ይፈልጋሉ?', 'Delete this feedback?', 'Delete?')),
                t(text('ተሰርዟል', 'Deleted', 'Haqame')),
                t(text('መሰረዝ አልተቻለም', 'Could not delete', 'Hin haqamne')),
                () => fb.refetch(),
              )}
              style={{ color: '#D6453D' }}
            >
              <Trash2 size={15} />
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

// ── Spec status ───────────────────────────────────────────────────────────────
type SpecStatus = 'pending' | 'prepared' | 'delivered';
const specStatusLabels = {
  pending:   text('በመጠባበቅ ላይ',       'Pending',   'Eegamaa'),
  prepared:  text('ስፔሲፊኬሽን ተዘጋጅቷል', 'Prepared',  "Qophaa'e"),
  delivered: text('ተሰጥቷል',           'Delivered', 'Kenname'),
};

// ── AI Key Admin ──────────────────────────────────────────────────────────────
function AiKeyAdmin() {
  const { t } = useSite();
  const [key, setKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const save = async () => {
    if (!key.trim()) return;
    setSaving(true); setSaved(null);
    try {
      const { error } = await (supabase as any)
        .from('assistant_settings')
        .upsert({ id: 1, openrouter_api_key: key.trim() }, { onConflict: 'id' });
      if (error) throw new Error(error.message);
      setSaved(true); setKey('');
      toast.success(t(text('ቁልፉ ተቀምጧል ✓', 'Key saved ✓', 'Key saved')));
    } catch (err: unknown) {
      setSaved(false);
      toast.error(err instanceof Error ? err.message : String(err));
    } finally { setSaving(false); }
  };

  const testChat = async () => {
    setTesting(true); setTestResult(null);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'hello' }], lang: 'en' }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setTestResult(`HTTP ${res.status}: ${j.error ?? 'error'}`);
        return;
      }
      const reader = res.body?.getReader();
      if (!reader) { setTestResult('no body'); return; }
      const dec = new TextDecoder();
      let buf = ''; let got = '';
      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        for (const line of buf.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const d = line.slice(6).trim();
          if (d === '[DONE]') break outer;
          try { const c = JSON.parse(d); if (c.text) { got = c.text.slice(0, 100); break outer; } } catch {}
        }
      }
      reader.cancel();
      setTestResult(got ? `✓ ${got}…` : 'empty reply');
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : String(err));
    } finally { setTesting(false); }
  };

  return (
    <div style={{ maxWidth: 480, padding: '24px 0' }}>
      <h3 style={{ fontWeight: 800, marginBottom: 16, color: '#12263F' }}>
        {t(text('AI ረዳት ቁልፍ', 'AI Assistant API Key', ''))}
      </h3>
      <p style={{ fontSize: '.9rem', color: '#4F6075', marginBottom: 16, lineHeight: 1.7 }}>
        {t(text('ቁልፉ ደህንነቱ ተጠብቆ ሰርቨር ላይ ብቻ ይነበባል። ወደ ጎብኚዎች አይላክም።', 'The key is stored in the database and read server-side only. Never sent to visitors.', ''))}
      </p>
      <label style={{ display: 'block', fontWeight: 700, fontSize: '.95rem', marginBottom: 8 }}>
        {t(text('OpenRouter API ቁልፍ', 'OpenRouter API key', ''))}
        <input type="password" className="field" style={{ marginTop: 6 }} placeholder="sk-or-…" value={key} autoComplete="new-password" onChange={e => { setKey(e.target.value); setSaved(null); }} />
      </label>
      {saved === true  && <p style={{ color: '#2F8F2A', fontWeight: 700, margin: '8px 0' }}>ተቀምጧል ✓</p>}
      {saved === false && <p style={{ color: '#D6453D', fontWeight: 700, margin: '8px 0' }}>አልተቀመጠም</p>}
      <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
        <Button disabled={saving || !key.trim()} onClick={save}>{saving ? t(text('እየተቀመጠ…', 'Saving…', '')) : t(text('አስቀምጥ', 'Save key', ''))}</Button>
        <Button variant="outline" disabled={testing} onClick={testChat}>{testing ? t(text('እየተፈተነ…', 'Testing…', '')) : t(text('ሙከራ', 'Test /api/chat', ''))}</Button>
      </div>
      {testResult && (
        <pre style={{ marginTop: 14, padding: '10px 14px', borderRadius: 10, background: testResult.startsWith('✓') ? '#F0FDF4' : '#FFF3F3', border: `1px solid ${testResult.startsWith('✓') ? '#D1FAE5' : '#FECACA'}`, fontSize: '.85rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: '#12263F' }}>
          {testResult}
        </pre>
      )}
      <p style={{ marginTop: 20, fontSize: '.82rem', color: '#8A99AB', lineHeight: 1.7 }}>
        {t(text('ቅድሚያ፦ Lovable → Project → Secrets → OPENROUTER_API_KEY ያክሉ። ይህ ዘዴ ከዳታቤዝ ቁልፍ ቅድሚያ አለው።', 'Preferred: add OPENROUTER_API_KEY in Lovable → Project → Secrets. This takes priority over the DB value.', ''))}
      </p>
    </div>
  );
}

// ── Spec response note cell ───────────────────────────────────────────────────
function SpecResponseCell({ id, initial, onSaved, t }: { id: string; initial: string; onSaved: () => void; t: (x: any) => string }) {
  const [note, setNote] = useState(initial);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      const { error } = await (supabase as any).from('specification_requests').update({ admin_response: note.trim() }).eq('id', id);
      if (error) throw new Error(error.message);
      toast.success(t(text('ተቀምጧል', 'Saved', '')));
      onSaved();
    } catch { toast.error(t(text('አልተቀመጠም', 'Could not save', ''))); }
    finally { setSaving(false); }
  };
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <input className="field" style={{ fontSize: '.8rem', height: 32, minWidth: 0, flex: 1 }}
        value={note} onChange={e => setNote(e.target.value)}
        placeholder={t(text('ምላሽ…', 'Response…', ''))} />
      <Button size="sm" disabled={saving} onClick={save} style={{ height: 32, padding: '0 8px', fontSize: '.78rem' }}>
        <Save size={12} />
      </Button>
    </div>
  );
}

// ── Main OfficeInbox ──────────────────────────────────────────────────────────
export function OfficeInbox() {
  const { t } = useSite();
  const [inboxTab, setInboxTab] = useState<'requests' | 'contacts' | 'specs' | 'training' | 'videos' | 'feedback' | 'team' | 'vacancies' | 'ai'>('requests');
  const [resolving, setResolving] = useState('');
  const queryClient = useQueryClient();

  const load    = useServerFn(getOfficeInbox);
  const resolve = useServerFn(resolveRequest);

  const inbox = useQuery({ queryKey: ['office-inbox'], queryFn: () => load(), retry: false });
  const specs = useQuery({
    queryKey: ['spec-requests'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('specification_requests').select('*').order('created_at', { ascending: false }).limit(500);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
    retry: false,
  });

  // Delete helpers scoped to queries that live here
  const deleteRequest = (id: string) => deleteRow(
    'service_requests', id,
    t(text('ይህን ጥያቄ ለመሰረዝ ይፈልጋሉ?', 'Delete this request?', 'Delete?')),
    t(text('ተሰርዟል', 'Deleted', 'Haqame')),
    t(text('መሰረዝ አልተቻለም', 'Could not delete', 'Hin haqamne')),
    () => inbox.refetch(),
  );

  const deleteContact = (id: string) => deleteRow(
    'contact_submissions', id,
    t(text('ይህን መልዕክት ለመሰረዝ ይፈልጋሉ?', 'Delete this message?', 'Delete?')),
    t(text('ተሰርዟል', 'Deleted', 'Haqame')),
    t(text('መሰረዝ አልተቻለም', 'Could not delete', 'Hin haqamne')),
    () => inbox.refetch(),
  );

  const deleteSpec = (id: string) => deleteRow(
    'specification_requests', id,
    t(text('ይህን ስፔሲፊኬሽን ለመሰረዝ ይፈልጋሉ?', 'Delete this specification request?', 'Delete?')),
    t(text('ተሰርዟል', 'Deleted', 'Haqame')),
    t(text('መሰረዝ አልተቻለም', 'Could not delete', 'Hin haqamne')),
    () => specs.refetch(),
  );

  return (
    <section className="office-inbox">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{t(text('የተጠበቀ የጽ/ቤት መግቢያ', 'SECURE OFFICE INBOX', 'Waajjira Seensa'))}</span>
          <h2>{t(text('ጥያቄዎች፣ መልዕክቶችና ስፔሲፊኬሽኖች', 'Requests, messages & specifications', 'Gaaffii, Ergaa & Specifications'))}</h2>
        </div>
      </div>

      {/* Inbox sub-tabs */}
      <div className="staff-login-tabs" style={{ marginBottom: 24 }} role="tablist">
        {([
          ['requests',  text('የቴክ ጥያቄዎች', 'IT Requests',     'Gaaffii IT')],
          ['specs',     text('ስፔሲፊኬሽኖች',  'Specifications',  'Specifications')],
          ['contacts',  text('መልዕክቶች',     'Messages',        'Ergaa')],
          ['feedback',  text('አስተያየቶች',    'Feedback',        'Yaada')],
          ['team',      text('ባለሙያዎች',     'Team',            'Garee')],
          ['vacancies', text('ማመልከቻዎች',    'Job Applications','Iyyannoo')],
          ['training',  text('ስልጠናዎች',     'Training',        'Leenjii')],
          ['videos',    text('ቪዲዮ ዜናዎች',   'Video News',      'Video')],
          ['ai',        text('AI ረዳት',      'AI Assistant',    'AI')],
        ] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={inboxTab === id}
            className={`staff-login-tab${inboxTab === id ? ' staff-login-tab-active' : ''}`}
            onClick={() => setInboxTab(id)}>
            {t(label)}
          </button>
        ))}
      </div>

      {/* ── IT Requests ── */}
      {inboxTab === 'requests' && (
        inbox.isPending ? <p role="status">{t(text('በመጫን ላይ…', 'Loading…', "Fe'amaa…"))}</p>
        : inbox.isError  ? <p role="alert">{t(text('ጥያቄዎች ሊጫኑ አልቻሉም።', 'Could not load requests.', "Gaaffii hin fe'amne."))}</p>
        : <>
          <div className="inbox-list">
            {inbox.data?.requests.map(r => (
              <RequestCard key={r.id} r={r} t={t}
                onSaved={() => inbox.refetch()}
                onDelete={deleteRequest}
                deleting={resolving === r.id}
              />
            ))}
          </div>
          {!inbox.data?.requests.length && <p className="empty-state">{t(text('ጥያቄዎች የሉም።', 'No IT requests yet.', 'Gaaffiin hin jiru.'))}</p>}
        </>
      )}

      {/* ── Specification Requests ── */}
      {inboxTab === 'specs' && (
        specs.isPending ? <p role="status">{t(text('በመጫን ላይ…', 'Loading…', "Fe'amaa…"))}</p>
        : specs.isError  ? <p role="alert">{t(text('ስፔሲፊኬሽን ጥያቄዎች ሊጫኑ አልቻሉም።', 'Could not load specification requests.', "Specifications hin fe'amne."))}</p>
        : <>
          {!specs.data?.length && <p className="empty-state">{t(text('ስፔሲፊኬሽን ጥያቄዎች የሉም።', 'No specification requests yet.', 'Specifications hin jiru.'))}</p>}
          <div className="spec-table-wrap">
            {specs.data && specs.data.length > 0 && (
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>{t(text('ቀን',  'Date',     'Guyyaa'))}</th>
                    <th>{t(text('ቢሮ',  'Office',   'Waajjira'))}</th>
                    <th>{t(text('ጠያቂ', 'Requester','Gaafataa'))}</th>
                    <th>{t(text('ስልክ', 'Phone',    'Bilbila'))}</th>
                    <th>{t(text('ዕቃ',  'Item',     'Meeshaa'))}</th>
                    <th>{t(text('ብዛት', 'Qty',      "Ba'ina"))}</th>
                    <th>{t(text('ዓላማ', 'Purpose',  'Kaayyoo'))}</th>
                    <th>{t(text('ሁኔታ', 'Status',   'Haala'))}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {specs.data.map((s: any) => (
                    <tr key={s.id}>
                      <td>{new Date(s.created_at).toLocaleDateString()}</td>
                      <td>{s.office_name}</td>
                      <td>{s.requester_name}</td>
                      <td>{s.phone}</td>
                      <td>{t(electronicsTypes[s.equipment_type as keyof typeof electronicsTypes] ?? { am: s.equipment_type, en: s.equipment_type, ha: s.equipment_type })}</td>
                      <td style={{ textAlign: 'center' }}>{s.quantity}</td>
                      <td className="spec-purpose">{s.work_purpose}</td>
                      <td>
                        <select className="field spec-status-select" value={s.status}
                          onChange={async e => {
                            const status = e.target.value as SpecStatus;
                            try {
                              const { error } = await (supabase as any).from('specification_requests').update({ status }).eq('id', s.id);
                              if (error) throw new Error(error.message);
                              await specs.refetch();
                              toast.success(t(text('ሁኔታ ተዘምኗል', 'Status updated', 'Haalli haaromfame')));
                            } catch { toast.error(t(text('ሊዘምን አልቻለም።', 'Could not update status.', 'Hin haaromfamne.'))); }
                          }}>
                          {Object.entries(specStatusLabels).map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}
                        </select>
                      </td>
                      <td style={{ minWidth: 180 }}>
                        <SpecResponseCell id={s.id} initial={s.admin_response ?? ''} onSaved={() => specs.refetch()} t={t} />
                      </td>
                      <td>
                        <Button variant="ghost" size="icon" title={t(text('ሰርዝ', 'Delete', 'Haquu'))} aria-label={t(text('ሰርዝ', 'Delete', 'Haquu'))} onClick={() => deleteSpec(s.id)} style={{ color: '#D6453D' }}>
                          <Trash2 size={15} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ── Contact Messages ── */}
      {inboxTab === 'contacts' && (
        inbox.isPending ? <p role="status">{t(text('በመጫን ላይ…', 'Loading…', "Fe'amaa…"))}</p>
        : <>
          {inbox.data?.contacts.map(c => (
            <article className="request-row" key={c.id}>
              <div>
                <h3>{c.subject}</h3>
                <p>{c.name} · {c.email}</p>
                <p className="request-description">{c.message}</p>
              </div>
              <div>
                <Button variant="ghost" size="icon" title={t(text('ሰርዝ', 'Delete', 'Haquu'))} aria-label={t(text('መልዕክቱን ሰርዝ', 'Delete message', 'Haquu'))} onClick={() => deleteContact(c.id)} style={{ color: '#D6453D' }}>
                  <Trash2 size={15} />
                </Button>
              </div>
            </article>
          ))}
          {!inbox.data?.contacts.length && <p className="empty-state">{t(text('መልዕክቶች የሉም።', 'No messages yet.', 'Ergaan hin jiru.'))}</p>}
        </>
      )}

      {/* ── Training ── */}
      {inboxTab === 'training' && <TrainingAdmin />}

      {/* ── Video News ── */}
      {inboxTab === 'videos' && <VideoAdmin />}

      {/* ── Feedback ── */}
      {inboxTab === 'feedback' && <FeedbackAdmin />}

      {/* ── Team ── */}
      {inboxTab === 'team' && <TeamAdmin />}

      {/* ── Job Applications ── */}
      {inboxTab === 'vacancies' && <VacancyApplicantsBrowser />}

      {/* ── AI Assistant settings ── */}
      {inboxTab === 'ai' && <AiKeyAdmin />}
    </section>
  );
}
