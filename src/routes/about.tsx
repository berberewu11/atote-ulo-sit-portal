import { createFileRoute } from '@tanstack/react-router';
import { Target, Telescope } from 'lucide-react';
import { useSite } from '@/components/site-shell';
import { nav, pageHead, text } from '@/lib/site-data';

export const Route = createFileRoute('/about')({
  head: () => pageHead('About Our Office', 'Mission, vision, core values and digital development journey of Wera Woreda Innovation & Technology Office, Halaba Zone.'),
  component: About,
});

const coreValues = [
  text('መረጃ ሃብት ነው', 'Information is wealth', 'Odeeffannoon qabeenyaa'),
  text('ውጤታችንም ሆነ ውድቀታችን የጋራችን ነው', 'Our success and failure belong to all of us', 'Injifannoo fi kufaatiin keenya kan walii galaati'),
  text('ለለውጥ መስራት', 'Working for change', 'Jijjiirama waliin hojjechuu'),
  text('አገልጋይነት', 'Service-mindedness', 'Tajaajilummaa'),
  text('ታማኝነትና ቅንነት', 'Integrity and sincerity', 'Amanamummaa fi qulqullummaa'),
  text('ሁሌም መማር', 'Always learning', 'Yeroo hundaa barachuu'),
  text('ውጤት ያሸልማል', 'Results are rewarded', "Bu'aan badhaafama"),
  text('በጋራ መስራት', 'Working together', 'Waliin hojjechuu'),
  text('ቀልጣፋና ውጤታማ አሰራር', 'Efficient and effective practice', "Hojii saffisaa fi bu'a-qabeessa"),
];

const milestones = [
  { year: '2022', color: 'blue',
    title: text('የመረጃ ማዕከላት', 'Community access', 'Odeeffannoo'),
    body: text('የገጠር መረጃ ማዕከላትን ማጠናከር።', 'Expanding rural access to information and digital resources.', 'Giddugala odeeffannoo baadiyyaa.') },
  { year: '2024', color: 'green',
    title: text('ትምህርት እና ግንኙነት', 'Connected learning', 'Barnoota Walqunnamtii'),
    body: text('ስኩል-ኔት እና ወረዳ-ኔት መሰረተ ልማት።', 'Strengthening School-Net and Wereda-Net infrastructure.', 'School-Net fi Wereda-Net guddifachuu.') },
  { year: '2026', color: 'gold',
    title: text('ዲጂታል አገልግሎቶች', 'Digital public services', 'Tajaajila Dijitaalaa'),
    body: text('ቀልጣፋ እና ግልጽ የህዝብ አገልግሎት።', 'Building efficient, accessible and transparent public services.', 'Tajaajila uummataa ifaa fi saffisaa.') },
];

function About() {
  const { t } = useSite();
  return (
    <>
      {/* ── 1. Hero banner ── */}
      <section className="about-hero">
        <span className="about-hero-ring" aria-hidden="true" />
        <div className="about-container">
          <div className="about-hero-label">
            <span className="about-hero-label-line" aria-hidden="true" />
            {t(text('ባህልን እና ፈጠራን በማገናኘት', 'Rooted in heritage. Driven by innovation.', 'Aadaa & Kalaqa'))}
          </div>
          <h1 className="about-hero-h1">{t(nav[4].label)}</h1>
          <p className="about-hero-sub">{t(text('በሀላባ ዞን፣ ማዕከላዊ ኢትዮጵያ ክልል፣ ለማህበረሰባችን ዲጂታል እድሎችን እንፈጥራለን።', 'Creating digital opportunities for our community in Halaba Zone, Central Ethiopia Region.', 'Halaba Zoona keessatti uummataaf carraa dijitaalaa uumna.'))}</p>
        </div>
      </section>
      <div className="about-accent-bar" aria-hidden="true" />

      {/* ── 2. Mission + Vision ── */}
      <section className="about-section">
        <div className="about-container about-mv-grid">

          {/* Mission */}
          <div className="about-card about-card-mission">
            <div className="about-card-top-bar" />
            <div className="about-icon-box about-icon-blue"><Target size={28} color="#fff" strokeWidth={2} /></div>
            <span className="about-pill about-pill-blue">01 / {t(text('ተልዕኮ', 'MISSION', 'Ergama'))}</span>
            <h2 className="about-card-title">{t(text('ተልዕኮ', 'Mission', 'Ergama'))}</h2>
            <p className="about-card-body">{t(text(
              'ለወረዳው ማህበራዊና ኢኮኖሚያዊ ልማት ጉልህ አስተዋጽኦ የሚያደርግ የሳይንስና የኢንፎርሜሽን ቴክኖሎጂ ስራዎችን ለህብረተሰቡ በአግባቡ በማልማት፣ በመተግበርና በማስፋት በወረዳው ብሎም አገራዊ የተወዳዳሪነት አቅምና በቴክኖሎጂ የዳበረ የአሰራር ስርዓት መፍጠር ነው።',
              'To develop, implement, and scale Innovation & Technology works that make a significant contribution to the social and economic development of the woreda, thereby building a nationally competitive capacity and a technology-driven system of work.',
              "Hojii saayinsii fi teknolojii hawaasummaa fi dinagdee woreda keessatti gumaachuu danda'u babal'isuun dandeettii wal dorgommii fi sirna hojii teknolojiin deeggarame uumuu."
            ))}</p>
            <span className="about-watermark" aria-hidden="true">01</span>
          </div>

          {/* Vision */}
          <div className="about-card about-card-vision">
            <div className="about-icon-box about-icon-white"><Telescope size={28} color="#fff" strokeWidth={2} /></div>
            <span className="about-pill about-pill-gold">02 / {t(text('ራዕይ', 'VISION', "Mul'ata"))}</span>
            <h2 className="about-card-title">{t(text('ራዕይ ', '2030 Vision', "Mul'ata "))}<span className="about-year-gold">2030</span></h2>
            <p className="about-card-body about-card-body-white">{t(text(
              'በ2030 በወረዳችን ውጤታማ የሆኑ የሳይንስና የኢንፎርሜሽን ቴክኖሎጂዎችን በፍጥነት የመማር፣ የማልማት፣ የመፍጠር፣ የማላመድ እና የመጠቀም አቅም ተገንብቶ ማየት',
              'By 2030, to see built in our woreda the capacity to rapidly learn, develop, create, adapt, and use effective science and information technologies.',
              'Bara 2030tti woreda keessatti dandeettii teknolojii saayinsii fi odeeffannoo saffisaan barachuu, guddisuu, uumuu fi fayyadamuu ijaaruu.'
            ))}</p>
            <span className="about-watermark" aria-hidden="true">02</span>
          </div>
        </div>
      </section>

      {/* ── 3. Core Values ── */}
      <section className="about-section about-section-paper">
        <div className="about-container">
          <div className="about-section-head">
            <span className="about-pill about-pill-teal">03 / {t(text('እሴቶች', 'CORE VALUES', 'Gatii Ijoo'))}</span>
            <h2 className="about-section-h2">{t(text('9 ዋና እሴቶች', '9 Core Values', 'Gatii Ijoo 9'))}</h2>
            <div className="about-gradient-bar" aria-hidden="true" />
          </div>
          <div className="about-values-grid">
            {coreValues.map((v, i) => (
              <div key={v.en} className={`about-value-card about-value-card-${(i % 4) + 1}`}>
                <span className={`about-value-num about-value-num-${(i % 4) + 1}`}>{i + 1}</span>
                <span>{t(v)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. Milestones ── */}
      <section className="about-section">
        <div className="about-container">
          <div className="about-section-head">
            <span className="about-pill about-pill-blue">{t(text('የማሳያ የልማት ጉዞ', 'ILLUSTRATIVE DEVELOPMENT JOURNEY', 'Misooma Fakkeenyaa'))}</span>
            <h2 className="about-section-h2">{t(text('የዲጂታል ልማት ምዕራፎች', 'Our digital milestones', 'Misooma Dijitaalaa'))}</h2>
            <div className="about-gradient-bar" aria-hidden="true" />
          </div>
          <div className="about-timeline">
            <div className="about-timeline-line" aria-hidden="true" />
            {milestones.map((m) => (
              <div key={m.year} className={`about-milestone about-milestone-${m.color}`}>
                <div className={`about-milestone-node about-milestone-node-${m.color}`}>{m.year}</div>
                <div className={`about-milestone-card${m.color === 'gold' ? ' about-milestone-card-gold' : ''}`}>
                  <h3 className="about-milestone-title">
                    {t(m.title)}
                    {m.color === 'gold' && <span className="about-gold-dot" aria-hidden="true">●</span>}
                  </h3>
                  <p className="about-milestone-body">{t(m.body)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
