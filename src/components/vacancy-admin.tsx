import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSite } from './site-shell';
import { text } from '@/lib/site-data';
import { Button } from './ui/button';
import { Download, FileText, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

type App = {
  id: string; reference_code: string; full_name: string; phone: string;
  email: string | null; education_level: string; field_of_study: string | null;
  experience_years: number; cv_path: string | null; status: string;
  created_at: string; document_id: string;
  // Extended
  gender: string | null; birth_date: string | null; phone_alt: string | null;
  address: string | null; kebele: string | null;
  institution: string | null; graduation_year: number | null; gpa: string | null;
  current_employer: string | null; current_position: string | null;
  experience_summary: string | null; skills: string | null; languages: string | null;
  extra_files: string[] | null; how_heard: string | null; note: string | null;
};

const STATUS_COLORS: Record<string, string> = {
  received: '#1F4FB5', shortlisted: '#2F8F2A', rejected: '#D6453D',
};

const EDU_MAP: Record<string, string> = {
  certificate: 'ሰርተፍኬት', diploma: 'ዲፕሎማ', degree: 'ዲግሪ',
  masters: 'ማስተርስ', doctorate: 'ዶክትሬት', other: 'ሌላ',
};

function DetailRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (!value && value !== 0) return null;
  return (
    <div className="vad-detail-row">
      <span className="vad-detail-label">{label}</span>
      <span className="vad-detail-value">{value}</span>
    </div>
  );
}

function AppDetail({ app, t, language, onDownload }: {
  app: App; t: (x: any) => string; language: string;
  onDownload: (path: string, name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="vad-detail-wrap">
      <button
        className="vad-expand-btn"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        {t(text('ዝርዝር', 'Details', ''))}
      </button>
      {open && (
        <div className="vad-detail-panel">
          <div className="vad-detail-grid">
            <DetailRow label={t(text('ፆታ', 'Gender', ''))} value={app.gender} />
            <DetailRow label={t(text('የትውልድ ቀን', 'Birth date', ''))} value={app.birth_date} />
            <DetailRow label={t(text('ሌላ ስልክ', 'Alt phone', ''))} value={app.phone_alt} />
            <DetailRow label={t(text('አድራሻ', 'Address', ''))} value={app.address} />
            <DetailRow label={t(text('ቀበሌ', 'Kebele', ''))} value={app.kebele} />
            <DetailRow label={t(text('ተቋም', 'Institution', ''))} value={app.institution} />
            <DetailRow label={t(text('የምረቃ ዓ.ም', 'Grad year', ''))} value={app.graduation_year} />
            <DetailRow label="GPA" value={app.gpa} />
            <DetailRow label={t(text('ቀጣሪ', 'Employer', ''))} value={app.current_employer} />
            <DetailRow label={t(text('ቦታ', 'Position', ''))} value={app.current_position} />
            <DetailRow label={t(text('ቋንቋዎች', 'Languages', ''))} value={app.languages} />
            <DetailRow label={t(text('ምንጭ', 'How heard', ''))} value={app.how_heard} />
          </div>
          {app.skills && (
            <div className="vad-detail-long">
              <strong>{t(text('ክህሎቶች', 'Skills', ''))}</strong>
              <p>{app.skills}</p>
            </div>
          )}
          {app.experience_summary && (
            <div className="vad-detail-long">
              <strong>{t(text('የልምድ ማጠቃለያ', 'Experience summary', ''))}</strong>
              <p>{app.experience_summary}</p>
            </div>
          )}
          {app.note && (
            <div className="vad-detail-long">
              <strong>{t(text('ማስታወሻ', 'Note', ''))}</strong>
              <p>{app.note}</p>
            </div>
          )}
          {/* Extra file downloads */}
          {app.extra_files && app.extra_files.length > 0 && (
            <div className="vad-detail-long">
              <strong>{t(text('ተጨማሪ ሰነዶች', 'Extra documents', ''))}</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                {app.extra_files.map((p, i) => (
                  <Button key={i} size="sm" variant="outline" onClick={() => onDownload(p, `${app.full_name}-extra-${i + 1}`)}>
                    <Download size={13} /> File {i + 1}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function VacancyApplicantsAdmin({ documentId }: { documentId: string }) {
  const { t, language } = useSite();
  const [apps, setApps] = useState<App[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await (supabase as any)
      .from('job_applications')
      .select('*')
      .eq('document_id', documentId)
      .order('created_at', { ascending: false });
    setApps(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [documentId]);

  const updateStatus = async (id: string, status: string) => {
    await (supabase as any).from('job_applications').update({ status }).eq('id', id);
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const downloadFile = async (storagePath: string, name: string) => {
    const { data } = await (supabase as any)
      .storage.from('applications')
      .createSignedUrl(storagePath, 60);
    if (data?.signedUrl) {
      const a = document.createElement('a');
      a.href = data.signedUrl; a.download = name; a.target = '_blank'; a.click();
    }
  };

  const deleteApp = async (a: App) => {
    if (!window.confirm(t(text('ይህን ማመልከቻ ለመሰረዝ ይፈልጋሉ?', 'Delete this application?', 'Delete?')))) return;
    // 1. Remove CV from storage if present
    if (a.cv_path) {
      const paths = [a.cv_path, ...(a.extra_files ?? [])];
      await (supabase as any).storage.from('applications').remove(paths);
    }
    // 2. Delete the row
    const { error } = await (supabase as any).from('job_applications').delete().eq('id', a.id);
    if (error) {
      toast.error(`${t(text('መሰረዝ አልተቻለም', 'Could not delete', ''))}: ${error.message}`);
    } else {
      toast.success(t(text('ተሰርዟል', 'Deleted', '')));
      setApps(prev => prev.filter(x => x.id !== a.id));
    }
  };

  const exportCsv = () => {
    const rows = visible.map(a => [
      a.reference_code, a.full_name, a.phone, a.email ?? '',
      EDU_MAP[a.education_level] ?? a.education_level,
      a.field_of_study ?? '', a.institution ?? '',
      a.experience_years, a.status,
      new Date(a.created_at).toLocaleDateString(),
    ]);
    const header = ['Reference', 'Name', 'Phone', 'Email', 'Education', 'Field', 'Institution', 'Exp', 'Status', 'Date'];
    const csv = '\uFEFF' + [header, ...rows]
      .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `applications-${documentId}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const visible = apps.filter(a =>
    (statusFilter === 'all' || a.status === statusFilter) &&
    (!search || a.full_name.toLowerCase().includes(search.toLowerCase()) || a.phone.includes(search))
  );

  const counts = {
    received:    apps.filter(a => a.status === 'received').length,
    shortlisted: apps.filter(a => a.status === 'shortlisted').length,
    rejected:    apps.filter(a => a.status === 'rejected').length,
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        {(['all', 'received', 'shortlisted', 'rejected'] as const).map(s => (
          <Button key={s} size="sm" variant={statusFilter === s ? 'default' : 'ghost'} onClick={() => setStatusFilter(s)}>
            {s === 'all'         ? t(text('ሁሉም', 'All', 'Mara'))
            : s === 'received'   ? t(text('ደርሷል', 'Received', 'Received'))
            : s === 'shortlisted' ? t(text('ተመርጧል', 'Shortlisted', 'Shortlisted'))
            :                      t(text('አልተመረጠም', 'Rejected', 'Rejected'))}
            {s !== 'all' && (
              <span style={{ marginLeft: 4, padding: '1px 7px', borderRadius: 999, fontSize: 10, background: STATUS_COLORS[s] + '22', color: STATUS_COLORS[s], fontWeight: 800 }}>
                {counts[s]}
              </span>
            )}
          </Button>
        ))}
        <input
          className="field"
          style={{ maxWidth: 220, height: 36, fontSize: 13 }}
          placeholder={t(text('ስም ወይም ስልክ…', 'Name or phone…', ''))}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <Button size="sm" variant="outline" onClick={exportCsv} style={{ marginLeft: 'auto' }}>
          <FileText size={14} />{t(text('ወደ CSV ላክ', 'Export CSV', 'CSV'))}
        </Button>
      </div>

      {loading ? <p role="status">{t(text('በመጫን ላይ…', 'Loading…', ''))}</p> : (
        <div className="spec-table-wrap">
          {!visible.length
            ? <p className="empty-state">{t(text('ማመልከቻዎች የሉም።', 'No applications.', ''))}</p>
            : (
              <table className="spec-table">
                <thead><tr>
                  <th>{t(text('ማጣቀሻ', 'Reference', ''))}</th>
                  <th>{t(text('ስም', 'Name', ''))}</th>
                  <th>{t(text('ስልክ', 'Phone', ''))}</th>
                  <th>{t(text('ትምህርት', 'Education', ''))}</th>
                  <th>{t(text('ልምድ', 'Exp', ''))}</th>
                  <th>{t(text('ቀን', 'Date', ''))}</th>
                  <th>{t(text('ሁኔታ', 'Status', ''))}</th>
                  <th>CV</th>
                  <th></th>
                  <th></th>
                </tr></thead>
                <tbody>
                  {visible.map(a => (
                    <tr key={a.id}>
                      <td style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 11 }}>{a.reference_code}</td>
                      <td>{a.full_name}</td>
                      <td>{a.phone}</td>
                      <td>{EDU_MAP[a.education_level] ?? a.education_level}</td>
                      <td style={{ textAlign: 'center' }}>{a.experience_years}</td>
                      <td>{new Date(a.created_at).toLocaleDateString()}</td>
                      <td>
                        <select
                          className="spec-status-select"
                          value={a.status}
                          onChange={e => updateStatus(a.id, e.target.value)}
                          style={{ color: STATUS_COLORS[a.status] ?? '#12263F' }}
                        >
                          <option value="received">{t(text('ደርሷል', 'Received', ''))}</option>
                          <option value="shortlisted">{t(text('ተመርጧል', 'Shortlisted', ''))}</option>
                          <option value="rejected">{t(text('አልተመረጠም', 'Rejected', ''))}</option>
                        </select>
                      </td>
                      <td>
                        {a.cv_path && (
                          <Button size="sm" variant="ghost" onClick={() => downloadFile(a.cv_path!, a.full_name + '-cv')}>
                            <Download size={14} />
                          </Button>
                        )}
                      </td>
                      <td>
                        <AppDetail app={a} t={t} language={language} onDownload={downloadFile} />
                      </td>
                      <td>
                        <Button size="sm" variant="ghost" title={t(text('ሰርዝ', 'Delete', ''))} aria-label={t(text('ማመልከቻ ሰርዝ', 'Delete application', ''))} onClick={() => deleteApp(a)} style={{ color: '#D6453D' }}>
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          }
        </div>
      )}
    </div>
  );
}
