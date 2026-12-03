import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, MapPin, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSite } from '@/components/site-shell';
import { NewsCards, TeamCards, StatCounter } from '@/components/content';
import { StatusTracker } from '@/components/status-tracker';
import { VideoCards } from '@/components/video-news';
import { trainingTitle } from '@/lib/office-features';
import { copy, images, pageHead, text, ui, nav } from '@/lib/site-data';

export const Route = createFileRoute('/')({
  head: () => {
    const head = pageHead('Atoti Ulo Woreda Innovation & Technology Office', 'Official public digital services, news and cultural heritage of Atoti Ulo Woreda in Halaba Zone, Central Ethiopia.');
    return { ...head, meta: [...head.meta, { property: 'og:image', content: images.pepper }, { name: 'twitter:image', content: images.pepper }] };
  },
  component: Home,
});

function Home() {
  const { t, news, docs } = useSite();
  const publishedNews = news.length > 0 ? news.length : 25;
  const publishedDocs = docs.length > 0 ? docs.length : 12;
  return (
    <>
      {/* ── Hero ── */}
      <section className="hero-light">
        {/* decorative background blobs via CSS */}
        <div className="hero-light-inner site-container">
          {/* Text column */}
          <div className="hero-light-text">
            <div className="hero-light-eyebrow">
              <span className="hero-light-eyebrow-dot" />
              {t(text('ሳይንስ እና ቴክኖሎጂ ለህዝባችን ልማት', 'SCIENCE & TECHNOLOGY FOR OUR COMMUNITY', 'Saayinsi & Teknolojii Uummataaf'))}
            </div>
            <h1 className="hero-light-h1">
              {t(text('የአቶቲ ኡሎ ወረዳ', 'Atoti Ulo Woreda', 'Atoti Ulo Woreda'))}{' '}
              <span className="hero-light-accent">{t(text('ኢኖቬሽንና ቴክኖሎጂ', 'Innovation & Technology', 'Innovation & Technology'))}</span>{' '}
              {t(text('ጽ/ቤት', 'Office', 'Waajjira'))}
            </h1>
            <p className="hero-light-sub">{t(text('በቴክኖሎጂ የተገናኘ፣ በእውቀት የበለጸገ ማህበረሰብ እንገነባለን። በስኩል-ኔት፣ በወረዳ-ኔት እና በገጠር መረጃ ማዕከላት ዲጂታል ለውጥን እውን እናደርጋለን።', 'Rooted in our heritage. Connected to our future. Advancing digital transformation through School-Net, Woreda-Net and rural information centers.', 'Aadaa keenya eegnee, boru waliin walitti hidhamna. School-Net, Woreda-Net fi giddugala odeeffannoo baadiyyaan misooma dijitaalaa guddifna.'))}</p>
            <div className="hero-light-actions">
              <Link to="/support" className="hbtn hbtn-primary">{t(text('የአገልግሎት ጥያቄ', 'Request IT support', 'IT Deeggarsa Gaafadhu'))}</Link>
              <Link to="/news" className="hbtn hbtn-outline">{t(text('ወቅታዊ ዜናዎች', 'Latest news', 'Oduu Haaraa'))}</Link>
              <Link to="/training" search={{ course: undefined }} className="hbtn hbtn-outline">{t(trainingTitle)}</Link>
              <Link to="/services" className="hbtn hbtn-outline">{t(nav[6].label)}</Link>
            </div>
            <div className="hero-light-location">
              <MapPin size={15} />
              <span>{t(text('ሀላባ ዞን፣ ማዕከላዊ ኢትዮጵያ ክልል', 'Halaba Zone, Central Ethiopia Region', 'Halaba Zoona, Giddugaleessa Itoophiyaa'))}</span>
            </div>
          </div>
          {/* Logo orb */}
          <div className="hero-light-orb-wrap">
            <div className="orb">
              <span className="ring" />
              <span className="ring-dot" />
              <img src="/office-logo.png?v=2" alt={t(copy.name)} className="orb-logo" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Ribbon + Impact strip ── */}
      <div className="heritage-ribbon" />
      <section className="impact-strip">
        <div className="site-container impact-grid">
          <div className="impact-stat"><strong>1,024+</strong><span>{t(text('የሰለጠኑ የሲቪል ሰርቪስ ሰራተኞች', 'Trained Civil Servants', 'Hojjettoonni Leenjifaman'))}</span></div>
          <div className="impact-stat"><strong>1,372+</strong><span>{t(text('የተጠገኑ የኢኮቴ መሳሪያዎች', 'Repaired ICT Devices', 'Meeshaalee ICT Suphaman'))}</span></div>
          <div className="impact-stat"><strong>1.8M+</strong><span>{t(text('ብር የህዝብ ፈንድ ቁጠባ', 'Birr Public Funds Saved', 'Birr Qusatame'))}</span></div>
          <div className="impact-stat"><strong>24/7</strong><span>{t(text('ዲጂታል ተደራሽነት', 'Digital Access', 'Dhaqqabummaa Dijitaalaa'))}</span></div>
        </div>
      </section>

      {/* ── Stats counter ── */}
      <section className="stats-section">
        <div className="site-container stats-grid">
          <StatCounter value={publishedNews} suffix="+" label={text('የታተሙ ዜናዎች', 'Published updates', 'Oduu Maxxanfame')} />
          <StatCounter value={publishedDocs} suffix="+" label={text('ሰነዶች እና ሪፖርቶች', 'Documents & reports', 'Sanadoota & Gabaasa')} />
          <StatCounter value={5} label={text('ዋና የስራ ዳይሬክቶሬቶች', 'Core directorates', 'Direktoreeti Ijoo')} />
          <StatCounter value={15} suffix="+" label={text('የገጠር መረጃ ማዕከላት', 'Rural information centers', 'Giddugala Odeeffannoo')} />
        </div>
      </section>

      {/* ── Latest news ── */}
      <section className="content-section home-news-heading-section">
        <div className="site-container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t(text('ከጽ/ቤታችን', 'FROM OUR OFFICE', 'Waajjira Ninke Irraa'))}</span>
              <h2>{t(copy.latest)}</h2>
              <p>{t(text('የቴክኖሎጂ ልማት፣ የማህበረሰብ እንቅስቃሴ እና ወቅታዊ መረጃዎች።', 'Technology, community and the latest from Atoti Ulo.', 'Teknolojii, uummata fi oduu Atoti Ulo.'))}</p>
            </div>
            <Button asChild variant="link"><Link to="/news">{t(copy.allNews)}<ArrowRight /></Link></Button>
          </div>
          <NewsCards items={news.slice(0, 3)} featuredFirst />
        </div>
      </section>

      {/* ── Status tracker ── */}
      <StatusTracker />

      {/* ── Video news ── */}
      <section className="content-section">
        <div className="site-container"><VideoCards limit={3} /></div>
      </section>

      {/* ── Core services ── */}
      <section className="content-section services-section">
        <div className="site-container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t(text('ለማህበረሰባችን', 'HERE TO SERVE', 'Uummata Ninkeef'))}</span>
              <h2>{t(copy.services)}</h2>
            </div>
            <Button asChild variant="link"><Link to="/directorates">{t(text('የስራ ክፍሎች', 'Explore directorates', 'Hojjii Kutaa'))}<ArrowRight /></Link></Button>
          </div>
          <TeamCards />
        </div>
      </section>

      {/* ── Executive Leadership Message ── */}
      <section className="content-section leadership-section">
        <div className="site-container">
          <div className="leadership-card">
            {/* left accent bar */}
            <span className="leadership-accent-bar" />

            {/* Portrait column */}
            <div className="leadership-portrait-col">
              <div className="leadership-portrait-frame">
                <img
                  src="/office-head.png"
                  alt={t(ui.headPhoto)}
                  className="leadership-portrait-img"
                  loading="lazy"
                />
              </div>
              <div className="leadership-name-badge">
                <strong>{t(text('አብዱልቃድር ሼህ አህመድ ሰይድ', 'Abdulkadir Sheik Ahmed Seyid', 'Abdulkadir Sheik Ahmed Seyid'))}</strong>
                <span>{t(text('የጽ/ቤቱ ኃላፊ', 'Head of Office', 'Hogganaa Waajjirichaa'))}</span>
                <span className="leadership-dept">{t(text('አቶቲ ኡሎ ወረዳ · ሀላባ ዞን', 'Atoti Ulo Woreda · Halaba Zone', 'Atoti Ulo Woreda · Halaba Zoona'))}</span>
              </div>
            </div>

            {/* Message column */}
            <div className="leadership-message-col">
              <div className="leadership-eyebrow">
                <span className="leadership-eyebrow-line" />
                <span>{t(text('የጽ/ቤቱ ኃላፊ መልዕክት', 'MESSAGE FROM THE HEAD OF OFFICE', 'Ergaa Hogganaa Waajjirichaa'))}</span>
              </div>

              <div className="leadership-quote-mark">
                <Quote size={36} strokeWidth={1.5} />
              </div>

              <p className="leadership-body">
                {t(text(
                  'ወደ አቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት ይፋዊ ድረ-ገጽ እንኳን ደህና መጡ። ጽ/ቤታችን ዜጎቻችን ቴክኖሎጂን ተደራሽ አድርጎ ማህበራዊ፣ ኢኮኖሚያዊ እና ትምህርታዊ ልማታቸውን ለማሻሻል ጠንካራ ቁርጠኝነት አለው። ሳይንስና ኢንፎርሜሽን ቴክኖሎጂ ለዜጎቻችን ተደራሽ እንዲሆን ምርጥ አገልግሎቶችን ለማቅረብ ቀን ከሌሊት እንሰራለን። በጋራ ዲጂታሉን ወደፊት እናሸጋግር።',
                  'Welcome to the official website of Atoti Ulo Woreda Innovation & Technology Office. Our office is firmly committed to making technology accessible to all citizens and improving their social, economic and educational development. We work day and night to deliver the best services so that Innovation & Technology reach every resident. Together, let us advance into a digital future.',
                  'Baga marsariitii waajjira Atoti Ulo Woreda Science & IT dhuftan. Waajjirri keenya lammiileen hundumtuu teknolojii akka argatan cimsinee hojjenna. Waliin boru dijitaalaa geenyu.'
                ))}
              </p>

              <div className="leadership-signature">
                <div className="leadership-signature-line" />
                <strong>{t(text('አብዱልቃድር ሼህ አህመድ ሰይድ', 'Abdulkadir Sheik Ahmed Seyid', 'Abdulkadir Sheik Ahmed Seyid'))}</strong>
                <span>{t(text('የጽ/ቤቱ ኃላፊ — አቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት', 'Head of Office — Atoti Ulo Woreda Innovation & Technology Office', 'Hogganaa Waajjirichaa'))}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Initiatives spotlight ── */}
      <section className="content-section services-section">
        <div className="site-container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t(text('አዲስ ተነሳሽነቶች', 'NEW INITIATIVES', 'Tattaaffii Haaraa'))}</span>
              <h2>{t(text('ዲጂታል ቀበሌ እና የወጣቶች ኢኖቬሽን ላብ', 'Digital Kebele & Youth Innovation Lab', 'Digital Kebele & Lab Kalaqa'))}</h2>
            </div>
            <Button asChild variant="link"><Link to="/services">{t(nav[6].label)}<ArrowRight /></Link></Button>
          </div>
          <div className="svc-spotlight" style={{ marginTop: 0 }}>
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
      </section>
    </>
  );
}
