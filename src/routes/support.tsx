import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Send, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSite } from '@/components/site-shell';
import { text, pageHead } from '@/lib/site-data';
import { serviceTypes, requestSchema, electronicsTypes, specRequestSchema } from '@/lib/request-schema';
import { supabase } from '@/integrations/supabase/client';

export const Route = createFileRoute('/support')({
  head: () => pageHead('Online IT Support & Service Request', 'Submit computer maintenance, network, software, digital training, or ICT purchase specification requests to Atoti Ulo Woreda Innovation & Technology Office.'),
  component: Support,
});

function Support() {
  const { t } = useSite();
  const [tab, setTab] = useState<'support' | 'spec'>('support');
  const [reference, setReference] = useState('');
  const [specRef, setSpecRef] = useState('');
  const [pending, setPending] = useState(false);

  const handleSupportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) { toast.error(t(text('እባክዎ ትክክለኛ ስልክ እና የተሟላ መግለጫ ያስገቡ።', 'Check your phone number and enter an issue description of at least 10 characters.', 'Bilbila fi ibsa guutuu galchi.'))); return; }
    setPending(true);
    try {
      const ref = `ATOTE-${new Date().getUTCFullYear()}-${crypto.randomUUID().replace(/-/g,'').slice(0,12).toUpperCase()}`;
      const { error } = await (supabase as any).from('service_requests').insert({ ...parsed.data, reference: ref, status: 'pending' });
      if (error) { console.error('[service_requests insert]', error); throw new Error(error.message); }
      setReference(ref);
      (e.target as HTMLFormElement).reset();
    } catch (err: unknown) {
      toast.error(t(text('ጥያቄዎ አልተላከም። እንደገና ይሞክሩ።', 'Your request could not be saved. Please try again.', "Gaaffiin hin kuufamne. Irra deebi'i.")));
    } finally { setPending(false); }
  };

  const handleSpecSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = specRequestSchema.safeParse({ ...raw, quantity: Number(raw['quantity']) });
    if (!parsed.success) { toast.error(t(text('እባክዎ ሁሉንም የሚፈለጉ መረጃዎች ያስገቡ።', 'Please fill in all required fields correctly.', 'Dirreewwan barbaachisoo guutuu galchi.'))); return; }
    setPending(true);
    try {
      const reference = `SPEC-${new Date().getUTCFullYear()}-${crypto.randomUUID().replace(/-/g,'').slice(0,10).toUpperCase()}`;
      const { error } = await (supabase as any).from('specification_requests').insert({ ...parsed.data, reference });
      if (error) throw new Error(error.message);
      setSpecRef(reference);
      (e.target as HTMLFormElement).reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t(text('ጥያቄ ሊቀመጥ አልቻለም።', 'Could not save request.', 'Gaaffiin hin kuufamne.')));
    } finally { setPending(false); }
  };

  return (
    <div className="service-page">
      {/* ── Hero ── */}
      <section className="sp-hero">
        <span className="sp-hero-ring" aria-hidden="true"/>
        <div className="sp-container">
          <div className="sp-hero-label"><span className="sp-hero-label-line" aria-hidden="true"/>{t(text('አገልግሎት ለሁሉም', 'SUPPORT FOR OUR COMMUNITY', 'Uummataaf Deeggarsa'))}</div>
          <h1 className="sp-hero-h1">{t(text('የኦንላይን አገልግሎት መጠየቂያ', 'Online IT Support & Service Request', 'Gaaffii Tajaajila IT'))}</h1>
          <p className="sp-hero-sub">{t(text('ለትምህርት ቤቶች፣ ለመንግስት ተቋማት እና ለአቶቲ ኡሎ ወረዳ ነዋሪዎች።', 'For schools, government offices and residents of Atoti Ulo Woreda.', 'Mana barumsaa, waajjira mootummaa fi jiraattota Atoti Ulo Woredaaf.'))}</p>
        </div>
      </section>
      <div className="sp-accent-bar" aria-hidden="true"/>

      {/* ── Body ── */}
      <div className="sp-container sp-body">
        {/* Tabs */}
        <div className="sp-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'support'} className={`sp-tab${tab === 'support' ? ' sp-tab-active' : ''}`} onClick={() => setTab('support')}>
            <Send size={14}/>{t(text('የቴክ ድጋፍ ጥያቄ', 'IT Support Request', 'Gaaffii IT'))}
          </button>
          <button role="tab" aria-selected={tab === 'spec'} className={`sp-tab${tab === 'spec' ? ' sp-tab-active' : ''}`} onClick={() => setTab('spec')}>
            <ShoppingCart size={14}/>{t(text('የግዢ ስፔሲፊኬሽን ጥያቄ', 'Purchase Specification Request', 'Gaaffii Specifications'))}
          </button>
        </div>

        {/* Two-column layout */}
        <div className="sp-layout">

          {/* Form column */}
          <div className="sp-form-col">
            {tab === 'support' ? (
              reference ? (
                <div className="sp-confirmation" role="status">
                  <CheckCircle2 size={40}/>
                  <h2>{t(text('ጥያቄዎ ተቀብሏል', 'Your request has been received', 'Gaaffiin Fudhatame'))}</h2>
                  <p>{t(text('የመከታተያ ቁጥር', 'Your reference number', 'Lakkoofsa Gaaffii'))}</p>
                  <strong>{reference}</strong>
                  <p>{t(text('ለክትትል ይህን ቁጥር ያስቀምጡ።', 'Keep this number when contacting the office about your request.', 'Lakkoofsa kana hordoffiidhaaf kuusi.'))}</p>
                  <Button variant="outline" onClick={() => setReference('')}>{t(text('ሌላ ጥያቄ ላክ', 'Submit another request', 'Gaaffii Biraa Ergi'))}</Button>
                </div>
              ) : (
                <div className="sp-card">
                  <div className="sp-card-topbar"/>
                  <form className="sp-form-grid" onSubmit={handleSupportSubmit} noValidate>
                    <label className="sp-label">{t(text('የአመልካች ስም', 'Applicant Name', 'Maqaa Gaafataa'))}<input className="sp-field" name="applicant_name" minLength={2} maxLength={100} required/></label>
                    <label className="sp-label">{t(text('ተቋም/ቀበሌ', 'Institution / Kebele', 'Dhaabbata / Kebele'))}<input className="sp-field" name="institution" minLength={2} maxLength={150} required/></label>
                    <label className="sp-label">{t(text('ስልክ ቁጥር', 'Phone Number', 'Lakkoofsa Bilbilaa'))}<input className="sp-field sp-field-phone" type="tel" name="phone" minLength={9} maxLength={20} required placeholder="+251…"/></label>
                    <label className="sp-label">{t(text('የአገልግሎት አይነት', 'Service Type', 'Gosa Tajaajilaa'))}<select className="sp-field sp-select" name="service_type">{Object.entries(serviceTypes).map(([k,l])=><option key={k} value={k}>{t(l)}</option>)}</select></label>
                    <label className="sp-label sp-span2">{t(text('የችግሩ መግለጫ', 'Issue Description', 'Ibsa Rakkoo'))}<textarea className="sp-field sp-textarea" name="description" minLength={10} maxLength={3000} required/></label>
                    <div className="sp-span2"><Button disabled={pending} type="submit" className="sp-btn-green"><Send size={16}/>{pending ? t(text('በመላክ ላይ…', 'Submitting…', 'Ergamaa…')) : t(text('ጥያቄ ላክ', 'Submit request', 'Gaaffii Ergi'))}</Button></div>
                  </form>
                </div>
              )
            ) : (
              specRef ? (
                <div className="sp-confirmation" role="status">
                  <CheckCircle2 size={40}/>
                  <h2>{t(text('ጥያቄዎ ተቀብሏል', 'Your request has been received', 'Gaaffiin Fudhatame'))}</h2>
                  <p>{t(text('የማጣቀሻ ቁጥር', 'Reference number', 'Lakkoofsa Gaaffii'))}</p>
                  <strong>{specRef}</strong>
                  <p>{t(text('ጽ/ቤቱ ስፔሲፊኬሽን አዘጋጅቶ ያሳውቅዎታል።', 'The office will prepare the specification and notify you.', 'Waajjirri specifications qopheessee beeksisa.'))}</p>
                  <Button variant="outline" onClick={() => setSpecRef('')}>{t(text('ሌላ ጥያቄ ላክ', 'Submit another request', 'Gaaffii Biraa Ergi'))}</Button>
                </div>
              ) : (
                <div className="sp-card">
                  <div className="sp-card-topbar sp-card-topbar-blue"/>
                  <form className="sp-form-grid" onSubmit={handleSpecSubmit} noValidate>
                    <label className="sp-label">{t(text('ከየትኛው ቢሮ / ጽ/ቤት', 'Requesting Office Name', 'Maqaa Waajjira Gaafataa'))}<input className="sp-field" name="office_name" minLength={2} maxLength={150} required placeholder={t(text('ጤና ጽ/ቤት፣ ትምህርት ጽ/ቤት…', 'Health Office, Education Office…', 'Waajjira Fayyaa, Barnoota…'))}/></label>
                    <label className="sp-label">{t(text('የጠያቂው ሙሉ ስም', 'Requester Full Name', 'Maqaa Guutuu Gaafataa'))}<input className="sp-field" name="requester_name" minLength={2} maxLength={100} required/></label>
                    <label className="sp-label">{t(text('ስልክ ቁጥር', 'Phone Number', 'Lakkoofsa Bilbilaa'))}<input className="sp-field sp-field-phone" type="tel" name="phone" minLength={9} maxLength={20} required placeholder="+251…"/></label>
                    <label className="sp-label">{t(text('የኤሌክትሮኒክስ ዕቃው ዓይነት', 'Electronics Type', 'Gosa Meeshaa Electirooniksii'))}<select className="sp-field sp-select" name="equipment_type">{Object.entries(electronicsTypes).map(([k,l])=><option key={k} value={k}>{t(l)}</option>)}</select></label>
                    <label className="sp-label sp-qty-label">{t(text('ብዛት', 'Quantity', "Baay'ina"))}<input className="sp-field sp-qty" type="number" name="quantity" min={1} max={999} defaultValue={1} required/></label>
                    <label className="sp-label sp-span2 sp-divider-top">{t(text('ለምን የስራ ሂደት እንደሚውል', 'Work Process & Intended Purpose', 'Kaayyoo fi Hojii Itti Fayyadamu'))}<textarea className="sp-field sp-textarea" name="work_purpose" minLength={10} maxLength={3000} required placeholder={t(text('ዕቃው ለምን አይነት ስራ እንደሚያስፈልግ ያብራሩ…', 'Explain what office task this equipment will support…', 'Hojii meeshaan kun gargaaru ibsi…'))}/></label>
                    <label className="sp-label sp-span2">{t(text('ተጨማሪ ማብራሪያ (አስፈላጊ ካልሆነ ሳይሞሉ ይቀሩ)', 'Additional Notes (Optional)', 'Ibsa Dabalataa (Dirqama Miti)'))}<textarea className="sp-field sp-textarea" name="notes" maxLength={2000}/></label>
                    <div className="sp-span2"><Button disabled={pending} type="submit" className="sp-btn-blue"><ShoppingCart size={15}/>{pending ? t(text('በመላክ ላይ…', 'Submitting…', 'Ergamaa…')) : t(text('ጥያቄ ላክ', 'Submit Request', 'Gaaffii Ergi'))}</Button></div>
                  </form>
                </div>
              )
            )}
          </div>

          {/* Side column */}
          <aside className="sp-side">
            {tab === 'support' ? (
              <div className="sp-side-card">
                <div className="sp-side-topbar"/>
                <h2 className="sp-side-title">{t(text('እንዴት ልንረዳዎ?', 'How can we help?', 'Akkam Deeggarru?'))}</h2>
                <div className="sp-side-title-bar" aria-hidden="true"/>
                <div className="sp-service-list">
                  {Object.values(serviceTypes).map((v,i) => (
                    <div key={v.en} className={`sp-service-item sp-svc-${(i%4)+1}`}>{t(v)}</div>
                  ))}
                </div>
                <div className="sp-info-box">{t(text('ጥያቄዎች በፈቃድ ባላቸው የጽ/ቤት ሰራተኞች ብቻ ይታያሉ። የይለፍ ቃል አይላኩ።', 'Requests are visible only to authorized office staff. Do not include passwords.', 'Gaaffii hojjettoota hayyama qabaniif qofa. Jecha darbii hin ergin.'))}</div>
              </div>
            ) : (
              <div className="sp-side-card">
                <div className="sp-side-topbar"/>
                <h2 className="sp-side-title">{t(text('ስፔሲፊኬሽን ጥያቄ ምንድን ነው?', 'What is a Specification Request?', 'Gaaffii Specifications Maal?'))}</h2>
                <div className="sp-side-title-bar" aria-hidden="true"/>
                <p className="sp-side-body">{t(text('ጽ/ቤቱ ለዕቃ ግዢዎ ትክክለኛ ቴክኒካዊ ዝርዝር (ስፔሲፊኬሽን) ያዘጋጃል። ለቢሮ ፋይናንስ ወይም ለፕሮኩርመንት ቡድን ያቀርቡት።', 'The office prepares a formal technical specification document for your procurement. Submit it to your finance or procurement team.', 'Waajjirri sanadaa specs teknikalaa qopheessa. Garee faayinaansii ykn procurement kee kennuuf.'))}</p>
                <div className="sp-info-box">{t(text('ጥያቄዎ ለፈቃድ ባላቸው ሰራተኞች ብቻ ይታያል።', 'Requests are visible to authorized staff only.', "Gaaffiin hojjettoota hayyamaa qofaaf mul'ata."))}</div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
