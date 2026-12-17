import { createFileRoute } from '@tanstack/react-router';
import { Mail,Phone,MapPin,Clock,Facebook,MessageSquareDot,User,Tag } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { contactSchema,feedbackSchema,feedbackCategories } from '@/lib/request-schema';
import { FAQ } from '@/components/faq';
import { useSite } from '@/components/site-shell';
import { Button } from '@/components/ui/button';
import { nav,copy,text,pageHead } from '@/lib/site-data';
import { supabase } from '@/integrations/supabase/client';

export const Route=createFileRoute('/contact')({head:()=>pageHead('Contact Our Office','Contact Atoti Ulo Woreda Innovation & Technology Office, find office hours and locate the office in Halaba Zone, Central Ethiopia Region.'),component:Contact});

function Contact(){
  const {t}=useSite();
  const [pending,setPending]=useState(false);
  const [fbPending,setFbPending]=useState(false);

  const handleContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) { toast.error(t(text('እባክዎ መረጃውን በትክክል ያስገቡ።','Please complete the fields and enter at least 10 characters for your message.','Odeeffannoo guutuu galchi.'))); return; }
    setPending(true);
    try {
      const { error } = await (supabase as any).from('contact_submissions').insert(parsed.data);
      if (error) { console.error('[contact_submissions insert]', error); throw new Error(error.message); }
      toast.success(t(text('መልዕክትዎ ተቀምጧል።','Your message is saved for office staff to review.','Ergaan kuufame.')));
      form.reset();
    } catch (err: unknown) {
      toast.error(t(text('መልዕክቱ አልተቀመጠም።','Unable to save your message. Please try again.','Ergaan hin kuufamne.')));
    } finally { setPending(false); }
  };

  const handleFeedback = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = feedbackSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) { toast.error(t(text('እባክዎ አስተያየቱን ያስገቡ።','Please enter your feedback message.','Yaada galchi.'))); return; }
    setFbPending(true);
    try {
      const { error } = await (supabase as any).from('public_feedback').insert(parsed.data);
      if (error) { console.error('[public_feedback insert]', error); throw new Error(error.message); }
      toast.success(t(text('አስተያየትዎ ተቀምጧል። እናመሰግናለን!','Feedback saved. Thank you!','Yaadni kuufame. Galatoomi!')));
      form.reset();
    } catch (err: unknown) {
      toast.error(t(text('አስተያየቱ አልተቀመጠም።','Unable to save feedback.','Yaadni hin kuufamne.')));
    } finally { setFbPending(false); }
  };

  const infoCards = [
    { Icon:Phone,  cls:'contact-icon-phone',  title:text('ስልክ','Phone','Bilbila'),        body:<a href="tel:+251 927 904 461">+251 927 904 461</a> },
    { Icon:Mail,   cls:'contact-icon-email',  title:text('ኢሜይል','Email','Imeelii'),       body:<a href="mailto:atotiiulloscitech@gmail.com">atotiiulloscitech@gmail.com</a> },
    { Icon:MapPin, cls:'contact-icon-addr',   title:text('አድራሻ','Location','Iddoo'),      body:t(text('ሀላባ ዞን፣ ማዕከላዊ ኢትዮጵያ ክልል','Halaba Zone, Central Ethiopia Region','Halaba Zoona')) },
    { Icon:Clock,  cls:'contact-icon-hours',  title:text('የስራ ሰዓት','Office hours',"Sa'aatii Hojii"), body:t(text('ሰኞ – አርብ፣ 2:30 – 11:30 የኢትዮጵያ ሰዓት','Monday – Friday, 2:30 – 11:30 Ethiopian time','Wiixata – Jimaata, 2:30 – 11:30')) },
  ] as const;

  return <>
    {/* ── Hero ── */}
    <section className="contact-hero">
      <span className="contact-hero-ring" aria-hidden="true"/>
      <div className="contact-container">
        <div className="contact-hero-label"><span className="contact-hero-label-line" aria-hidden="true"/>{t(text('እናነጋግረን',"LET'S CONNECT",'Ninke Quunnami'))}</div>
        <h1 className="contact-hero-h1">{t(nav[5].label)}</h1>
        <p className="contact-hero-sub">{t(text('ለአገልግሎት ጥያቄ፣ ለቴክኒክ ድጋፍ ወይም ለአስተያየት ከጽ/ቤታችን ጋር ይገናኙ።','Get in touch for service requests, technical support or feedback.','Gaaffii tajaajilaa, deeggarsa fi yaadaaf nu quunnami.'))}</p>
      </div>
    </section>
    <div className="contact-accent-bar" aria-hidden="true"/>

    {/* ── Main layout ── */}
    <div className="contact-container contact-layout">

      {/* Forms column */}
      <div className="contact-forms-col">

        {/* Message form */}
        <div className="contact-card">
          <div className="contact-card-topbar"/>
          <h2 className="contact-card-title">{t(text('መልዕክት ይላኩልን','Send us a message','Ergaa Nuuf Ergi'))}</h2>
          <div className="contact-title-bar" aria-hidden="true"/>
          <form className="contact-form-grid" onSubmit={handleContact} noValidate>
            <label className="contact-label contact-label-icon-user">
              {t(text('ሙሉ ስም','Full name','Maqaa Guutuu'))}
              <input className="contact-field contact-field-icon" name="name" minLength={2} maxLength={100} required/>
            </label>
            <label className="contact-label contact-label-icon-mail">
              {t(text('ኢሜይል','Email address','Imeelii'))}
              <input className="contact-field contact-field-icon" type="email" name="email" maxLength={255} required/>
            </label>
            <label className="contact-label contact-label-icon-tag contact-span2">
              {t(text('ጉዳይ','Subject','Dhimma'))}
              <input className="contact-field contact-field-icon" name="subject" minLength={2} maxLength={200} required/>
            </label>
            <label className="contact-label contact-span2">
              {t(text('መልዕክት','Message','Ergaa'))}
              <textarea className="contact-field contact-textarea" name="message" minLength={10} maxLength={3000} required/>
            </label>
            <div className="contact-span2">
              <Button type="submit" disabled={pending} className="contact-btn-primary">
                {t(copy.send)}<Mail size={16}/>
              </Button>
              <p className="contact-privacy-note">{t(text('መልዕክቶችዎ ለጽ/ቤቱ በግል ይቀመጣሉ።','Messages are stored privately for the office.','Ergaan dhuunfaan waajjiraaf kuufama.'))}</p>
            </div>
          </form>
        </div>

        {/* Feedback form */}
        <div className="contact-card contact-card-feedback">
          <div className="contact-card-topbar contact-card-topbar-gold"/>
          <h2 className="contact-card-title">
            <span className="contact-fb-icon-box"><MessageSquareDot size={22} color="#fff"/></span>
            {t(text('አስተያየትና ጥቆማ','Feedback & Suggestions','Yaada & Gorsa'))}
          </h2>
          <div className="contact-title-bar contact-title-bar-gold" aria-hidden="true"/>
          <form className="contact-form-grid" onSubmit={handleFeedback} noValidate>
            <label className="contact-label">{t(text('ስም (አማራጭ)','Name (optional)','Maqaa (dirqama miti)'))}<input className="contact-field" name="name" maxLength={100}/></label>
            <label className="contact-label">{t(text('ስልክ (አማራጭ)','Phone (optional)','Bilbila (dirqama miti)'))}<input className="contact-field" type="tel" name="phone" maxLength={20}/></label>
            <label className="contact-label contact-span2">{t(text('ምድብ','Category','Gosa'))}<select className="contact-field contact-select" name="category">{Object.entries(feedbackCategories).map(([k,l])=><option key={k} value={k}>{t(l)}</option>)}</select></label>
            <label className="contact-label contact-span2">{t(text('አስተያየትዎ / ጥቆማዎ','Your feedback or suggestion','Yaada keessan'))}<textarea className="contact-field contact-textarea" name="message" minLength={5} maxLength={3000} required/></label>
            <div className="contact-span2"><Button type="submit" disabled={fbPending} className="contact-btn-blue"><MessageSquareDot size={15}/>{t(text('አስተያየት ላክ','Send Feedback','Yaada Ergi'))}</Button></div>
          </form>
        </div>
      </div>

      {/* Info column */}
      <aside className="contact-info-col">
        {infoCards.map(({Icon,cls,title,body})=>(
          <div className="contact-info-card" key={title.en}>
            <span className={`contact-info-icon ${cls}`}><Icon size={22} color="#fff"/></span>
            <div>
              <strong className="contact-info-title">{t(title)}</strong>
              <p className="contact-info-body">{body}</p>
            </div>
          </div>
        ))}
        <div className="contact-social-row">
          <span className="contact-social-label">{t(text('ማህበራዊ ሚዲያ','Social media','Social media'))}</span>
          <a href="https://www.facebook.com/AUWSITO" target="_blank" rel="noreferrer" className="contact-social-chip"><Facebook size={14}/>facebook.com/AUWSITO</a>
          <a href="https://halaba.gov.et" target="_blank" rel="noreferrer" className="contact-social-chip">halaba.gov.et</a>
        </div>
        <iframe className="contact-map" title="Halaba Zone, Central Ethiopia Region" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Halaba%20Zone%20Ethiopia&t=&z=10&ie=UTF8&iwloc=&output=embed"/>
      </aside>
    </div>

    <FAQ/>
    <div style={{paddingBottom:'90px'}} aria-hidden="true"/>
  </>;
}
