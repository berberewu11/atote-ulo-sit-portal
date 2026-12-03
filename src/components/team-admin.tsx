import { useState, useEffect, useRef } from 'react';
import { UserCircle2, Pencil, Trash2, Plus, Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSite } from './site-shell';
import { text } from '@/lib/site-data';
import { Button } from './ui/button';

type Member = {
  id: string; directorate_key: string; kind: 'lead' | 'expert';
  position_am: string; position_en: string;
  name_am: string | null; name_en: string | null;
  photo_url: string | null; sort_order: number;
};

const DIRECTORATES = [
  { key: 'ict',      am: 'የኢኮቴ ዳይሬክቶሬት',      en: 'ICT Directorate' },
  { key: 'software', am: 'የሶፍትዌር ዳይሬክቶሬት',    en: 'Software Directorate' },
  { key: 'science',  am: 'የሳይንስና ፈጠራ ዳይሬክቶሬት', en: 'Science & Innovation Directorate' },
  { key: 'hr',       am: 'የሰው ሀብት ዳይሬክቶሬት',    en: 'HR Directorate' },
  { key: 'planning', am: 'የዕቅድና በጀት ዳይሬክቶሬት',  en: 'Planning & Budget Directorate' },
];

export function TeamAdmin() {
  const { t, language } = useSite();
  const [dirKey, setDirKey] = useState(DIRECTORATES[0]!.key);
  const [members, setMembers] = useState<Member[]>([]);
  const [editing, setEditing] = useState<Member | null>(null);
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const newFile = useRef<File | null>(null);

  const load = async () => {
    const { data } = await (supabase as any).from('team_members').select('*').eq('directorate_key', dirKey).order('sort_order');
    setMembers(data ?? []);
  };
  useEffect(() => { load(); setEditing(null); setAdding(false); }, [dirKey]);

  const resizeImage = (file: File): Promise<Blob> => new Promise(resolve => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const w = Math.min(img.width, 600);
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = Math.round(img.height * w / img.width);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(b => resolve(b!), 'image/jpeg', 0.88);
    };
    img.src = url;
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { alert(t(text('ፋይሉ ከ2 MB መብለጥ የለበትም።', 'File must be under 2 MB.', 'File max 2 MB.'))); return; }
    const resized = await resizeImage(f);
    newFile.current = new File([resized], f.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' });
    setPreviewUrl(URL.createObjectURL(resized));
  };

  const save = async (form: HTMLFormElement, member: Member | null) => {
    setPending(true);
    try {
      const fd = new FormData(form);
      let photoUrl = member?.photo_url ?? null;
      if (newFile.current) {
        if (member?.photo_url) {
          const oldPath = member.photo_url.split('/team-photos/').pop();
          if (oldPath) await (supabase as any).storage.from('team-photos').remove([oldPath]);
        }
        const path = `${dirKey}/${Date.now()}.jpg`;
        await (supabase as any).storage.from('team-photos').upload(path, newFile.current, { contentType: 'image/jpeg', upsert: true });
        const { data: { publicUrl } } = (supabase as any).storage.from('team-photos').getPublicUrl(path);
        photoUrl = publicUrl;
        newFile.current = null;
      }
      const row = {
        directorate_key: dirKey,
        kind: fd.get('kind') as 'lead' | 'expert',
        position_am: fd.get('position_am') as string,
        position_en: fd.get('position_en') as string,
        name_am: (fd.get('name_am') as string) || null,
        name_en: (fd.get('name_en') as string) || null,
        photo_url: photoUrl,
        sort_order: Number(fd.get('sort_order') ?? 0),
      };
      if (member) {
        await (supabase as any).from('team_members').update(row).eq('id', member.id);
      } else {
        await (supabase as any).from('team_members').insert(row);
      }
      setEditing(null); setAdding(false); setPreviewUrl(null);
      await load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : String(err));
    } finally { setPending(false); }
  };

  const del = async (m: Member) => {
    if (!confirm(t(text('ይሰርዙ?', 'Delete this member?', 'Delete?')))) return;
    if (m.photo_url) {
      const p = m.photo_url.split('/team-photos/').pop();
      if (p) await (supabase as any).storage.from('team-photos').remove([p]);
    }
    await (supabase as any).from('team_members').delete().eq('id', m.id);
    await load();
  };

  const MemberForm = ({ member }: { member: Member | null }) => (
    <form className="editor-form" style={{ maxWidth: 560, marginBottom: 24 }} onSubmit={e => { e.preventDefault(); save(e.currentTarget, member); }}>
      <label>{t(text('ዓይነት', 'Kind', 'Kind'))}<select className="field" name="kind" defaultValue={member?.kind ?? 'expert'}><option value="lead">{t(text('ቡድን መሪ', 'Team Lead', 'Lead'))}</option><option value="expert">{t(text('ባለሙያ', 'Expert', 'Expert'))}</option></select></label>
      <label>{t(text('ቦታ · አማርኛ', 'Position · Amharic', 'AM'))}<input className="field" name="position_am" defaultValue={member?.position_am} required /></label>
      <label>{t(text('ቦታ · እንግሊዝኛ', 'Position · English', 'EN'))}<input className="field" name="position_en" defaultValue={member?.position_en} required /></label>
      <label>{t(text('ስም · አማርኛ', 'Name · Amharic', 'AM'))}<input className="field" name="name_am" defaultValue={member?.name_am ?? ''} /></label>
      <label>{t(text('ስም · እንግሊዝኛ', 'Name · English', 'EN'))}<input className="field" name="name_en" defaultValue={member?.name_en ?? ''} /></label>
      <label>{t(text('ቅደም ተከተል', 'Sort order', 'Order'))}<input className="field" type="number" name="sort_order" defaultValue={member?.sort_order ?? members.length} /></label>
      <label className="form-wide">
        {t(text('ፎቶ (JPG/PNG/WEBP, ≤2 MB)', 'Photo (JPG/PNG/WEBP, ≤2 MB)', 'Photo'))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
          {(previewUrl ?? member?.photo_url) ? <img src={previewUrl ?? member?.photo_url ?? ''} style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }} alt="" /> : <UserCircle2 size={48} style={{ color: 'var(--muted-foreground)' }} />}
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload size={14} />{t(text('ፎቶ ምረጥ', 'Choose photo', 'Upload'))}</Button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleFileChange} />
        </div>
      </label>
      <div className="form-wide" style={{ display: 'flex', gap: 10 }}>
        <Button type="submit" disabled={pending}>{t(text('አስቀምጥ', 'Save', 'Save'))}</Button>
        <Button type="button" variant="outline" onClick={() => { setEditing(null); setAdding(false); setPreviewUrl(null); }}>{t(text('ሰርዝ', 'Cancel', 'Cancel'))}</Button>
      </div>
    </form>
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        {DIRECTORATES.map(d => (
          <Button key={d.key} variant={dirKey === d.key ? 'default' : 'ghost'} onClick={() => setDirKey(d.key)}>
            {language === 'am' ? d.am : d.en}
          </Button>
        ))}
      </div>

      {adding && <MemberForm member={null} />}
      {editing && <MemberForm member={editing} />}

      <div className="document-list">
        {members.map(m => (
          <article className="admin-row" key={m.id}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {m.photo_url ? <img src={m.photo_url} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} alt="" /> : <UserCircle2 size={40} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />}
              <div>
                <h3>{language === 'am' ? (m.name_am ?? t(text('ስም አልገባም', 'Not added', 'N/A'))) : (m.name_en ?? m.name_am ?? t(text('ስም አልገባም', 'Not added', 'N/A')))}</h3>
                <small>{language === 'am' ? m.position_am : m.position_en} · <span style={{ color: m.kind === 'lead' ? 'var(--primary)' : 'var(--muted-foreground)' }}>{m.kind === 'lead' ? t(text('ቡድን መሪ', 'Team Lead', 'Lead')) : t(text('ባለሙያ', 'Expert', 'Expert'))}</span></small>
              </div>
            </div>
            <div className="admin-row-actions">
              <Button variant="ghost" size="icon" onClick={() => { setEditing(m); setAdding(false); setPreviewUrl(null); newFile.current = null; }}><Pencil /></Button>
              <Button variant="ghost" size="icon" onClick={() => del(m)}><Trash2 /></Button>
            </div>
          </article>
        ))}
        {!members.length && <p className="empty-state">{t(text('ቡድን አባላት የሉም።', 'No team members yet.', 'No members.'))}</p>}
      </div>

      {!adding && !editing && (
        <Button style={{ marginTop: 16 }} onClick={() => { setAdding(true); setEditing(null); }}>
          <Plus size={15} />{t(text('አዲስ ቦታ ጨምር', 'Add position', 'Add'))}
        </Button>
      )}
    </div>
  );
}
