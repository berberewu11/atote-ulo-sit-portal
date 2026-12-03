import { supabase } from '@/integrations/supabase/client';
import { text } from '@/lib/site-data';

export type VacancyDoc = {
  id: string;
  title: { am: string; en: string; ha: string };
  position_am?: string | null;
  position_en?: string | null;
  positions_count?: number | null;
  requirements_am?: string | null;
  requirements_en?: string | null;
  workplace_am?: string | null;
  workplace_en?: string | null;
  deadline?: string | null;
  file_url?: string | null;
};

export const EDU_LEVELS = [
  { v: 'certificate', am: 'ሰርተፍኬት', en: 'Certificate' },
  { v: 'diploma',     am: 'ዲፕሎማ',   en: 'Diploma' },
  { v: 'degree',      am: 'ዲግሪ',     en: 'Degree' },
  { v: 'masters',     am: 'ማስተርስ',   en: 'Masters' },
  { v: 'other',       am: 'ሌላ',      en: 'Other' },
];

export const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const MAX_SIZE = 5 * 1024 * 1024;

export function isClosed(deadline?: string | null) {
  if (!deadline) return false;
  return new Date(deadline) < new Date(new Date().toDateString());
}

export function deadlinePill(deadline?: string | null, t?: (x: any) => string) {
  if (!deadline) return null;
  const d = new Date(deadline);
  const today = new Date(new Date().toDateString());
  const diff = Math.floor((d.getTime() - today.getTime()) / 86400000);
  if (diff < 0)  return { label: t ? t(text('ተዘግቷል', 'Closed', 'Cufame')) : 'Closed', color: '#8A99AB', textColor: '#fff' };
  if (diff === 0) return { label: t ? t(text('ዛሬ ይዘጋል', 'Closes today', "Har'a cufama")) : 'Closes today', color: '#D6453D', textColor: '#fff' };
  if (diff <= 3)  return { label: `${diff} ${t ? t(text('ቀን ቀርቷል', 'days left', 'Guyyaa hafe')) : 'days left'}`, color: '#E0A81C', textColor: '#12263F' };
  return { label: `${diff} ${t ? t(text('ቀን ቀርቷል', 'days left', 'days left')) : 'days left'}`, color: '#2F8F2A', textColor: '#fff' };
}

/** Validate the application FormData. Returns fieldName → error message. */
export function validateForm(
  fd: FormData,
  cvFile: File | null,
  t: (x: any) => string,
): Record<string, string> {
  const e: Record<string, string> = {};
  const trim = (k: string) => String(fd.get(k) ?? '').trim();
  if (!trim('full_name')) e['full_name'] = t(text('ሙሉ ስም ያስፈልጋል።', 'Full name required.', ''));
  const ph = trim('phone');
  if (!ph.match(/^\+?[0-9 ()-]{9,20}$/)) e['phone'] = t(text('ትክክለኛ ስልክ ቁጥር ያስፈልጋል።', 'Valid phone required.', ''));
  if (!trim('education_level')) e['education_level'] = t(text('የትምህርት ደረጃ ያስፈልጋል።', 'Education level required.', ''));
  if (!trim('field_of_study'))  e['field_of_study']  = t(text('የትምህርት መስክ ያስፈልጋል።', 'Field of study required.', ''));
  const exp = Number(trim('experience_years'));
  if (isNaN(exp) || exp < 0 || exp > 50) e['experience_years'] = t(text('0–50 ዓመት ያስፈልጋል።', '0–50 years required.', ''));
  if (!cvFile) e['cv'] = t(text('ሲቪ ያስፈልጋል።', 'CV required.', ''));
  if (!fd.get('consent')) e['consent'] = t(text('ስምምነቱ ያስፈልጋል።', 'Consent required.', ''));
  return e;
}

/** Upload CV + extra files, insert row. Returns reference code or throws. */
export async function submitApplication(
  fd: FormData,
  cvFile: File,
  vacancyId: string,
  t: (x: any) => string,
  extraFiles: File[] = [],
): Promise<string> {
  const trim = (k: string) => String(fd.get(k) ?? '').trim();

  const { data: dup } = await (supabase as any)
    .from('job_applications')
    .select('id')
    .eq('document_id', vacancyId)
    .eq('phone', trim('phone'))
    .limit(1);
  if (dup?.length) {
    throw new Error(t(text('ይህ ስልክ ቁጥር አስቀድሞ ተመዝግቧል።', 'This phone is already registered for this vacancy.', '')));
  }

  const cvExt = cvFile.name.split('.').pop()?.toLowerCase() ?? 'pdf';
  const cvPath = `applications/${vacancyId}/${crypto.randomUUID()}.${cvExt}`;
  const { error: upErr } = await (supabase as any)
    .storage.from('applications')
    .upload(cvPath, cvFile, { contentType: cvFile.type, upsert: false });
  if (upErr) throw new Error(upErr.message);

  const extraPaths: string[] = [];
  for (const f of extraFiles) {
    const ext = f.name.split('.').pop()?.toLowerCase() ?? 'pdf';
    const p = `applications/${vacancyId}/${crypto.randomUUID()}.${ext}`;
    const { error: eErr } = await (supabase as any)
      .storage.from('applications')
      .upload(p, f, { contentType: f.type, upsert: false });
    if (eErr) throw new Error(eErr.message);
    extraPaths.push(p);
  }

  const ref = `JOB-${new Date().getUTCFullYear()}-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
  const { error } = await (supabase as any).from('job_applications').insert({
    reference_code: ref,
    document_id: vacancyId,
    full_name: trim('full_name'),
    phone: trim('phone'),
    email: trim('email') || null,
    education_level: trim('education_level'),
    field_of_study: trim('field_of_study'),
    experience_years: Number(trim('experience_years')),
    note: trim('cover_note') || null,
    cv_path: cvPath,
    consent: true,
    status: 'received',
    gender: trim('gender') || null,
    birth_date: trim('birth_date') || null,
    phone_alt: trim('phone_alt') || null,
    address: trim('address') || null,
    kebele: trim('kebele') || null,
    institution: trim('institution') || null,
    graduation_year: Number(trim('graduation_year')) || null,
    gpa: trim('gpa') || null,
    current_employer: trim('current_employer') || null,
    current_position: trim('current_position') || null,
    experience_summary: trim('experience_summary') || null,
    skills: trim('skills') || null,
    languages: trim('languages') || null,
    extra_files: extraPaths.length ? extraPaths : null,
    how_heard: trim('how_heard') || null,
  });
  if (error) throw new Error(error.message);
  return ref;
}
