import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { Button } from './ui/button';
import { useSite } from './site-shell';
import { text } from '@/lib/site-data';

const TRACKS = [
  {
    id: 'ethio-coders' as const,
    am: 'የፕሮግራሚንግ መሠረታዊ ክህሎት',
    en: 'Programming Fundamentals',
    desc: text(
      'ፕሮግራሚንግን ከዜሮ ጀምሮ ይማሩ — Python፣ ሎጂክ፣ algorithms እና ተግባራዊ ፕሮጀክቶችን ያካትታል።',
      'Learn programming from scratch — Python, logic, algorithms and practical projects.',
      'Programming from scratch.',
    ),
  },
  {
    id: 'ict-basics' as const,
    am: 'የዳታ ሳይንስ መሠረታዊ ክህሎት',
    en: 'Data Science Fundamentals',
    desc: text(
      'ዳታን ሰብስቦ ማጽዳት፣ መተንተን እና ማሳየት — pandas፣ visualization እና ML basics።',
      'Collect, clean, analyse and visualise data — pandas, visualisation and ML basics.',
      'Data science basics.',
    ),
  },
  {
    id: 'network' as const,
    am: 'የአንድሮይድ መተግበሪያ ግንባታ',
    en: 'Android Developer Fundamentals',
    desc: text(
      'ለ Android ስማርትፎን ሙሉ መተግበሪያዎችን ይገንቡ — Kotlin / Java፣ UI design እና Play Store deployment።',
      'Build full Android apps — Kotlin / Java, UI design and Play Store deployment.',
      'Android app development.',
    ),
  },
  {
    id: 'ethio-coders' as const, // maps to same registration slug; keep for display
    am: 'የአርቲፊሻል ኢንተለጀንስ መሠረታዊ ክህሎት',
    en: 'Artificial Intelligence Fundamentals',
    desc: text(
      'AI ምን ማለት ነው? Machine learning፣ neural networks፣ ተግባራዊ AI tools — ለጀማሪዎች።',
      'What is AI? Machine learning, neural networks, practical AI tools — for beginners.',
      'AI for beginners.',
    ),
  },
];

export function EthioCoders() {
  const { t } = useSite();

  return (
    <section className="ethio-coders-section">
      <div className="site-container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t(text('5 ሚሊዮን ኢትዮጵያዊ ኮደርስ', '5 MILLION ETHIOPIAN CODERS', '5M Ethiopian Coders'))}</span>
            <h2>{t(text('ኢትዮ ኮደርስ ትምህርታዊ ክህሎቶች', 'Ethio Coders Learning Tracks', 'Ethio Coders'))}</h2>
            <p>{t(text(
              'አቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት ከ5 ሚሊዮን ኢትዮጵያዊ ኮደርስ ሀገራዊ ፕሮግራም ጋር በቅንጅት ይሰራል።',
              'Wera Woreda Innovation & Technology Office partners with the 5 Million Ethiopian Coders national programme.',
              'Partnered with 5M Ethiopian Coders.',
            ))}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <a href="https://ethiocoders.et" target="_blank" rel="noreferrer">
              ethiocoders.et <ExternalLink size={12} />
            </a>
          </Button>
        </div>

        <div className="coders-grid">
          {TRACKS.map((track, i) => (
            <article key={`${track.id}-${i}`} className="coders-card" data-num={`0${i + 1}`}>
              <span className="coders-num">0{i + 1}</span>
              <h3>{track.am}</h3>
              <p className="coders-en">{track.en}</p>
              <p className="coders-desc">{t(track.desc)}</p>
              <div className="coders-actions">
                <Button asChild size="sm">
                  <a href="https://ethiocoders.et" target="_blank" rel="noreferrer">
                    {t(text('ኮርሱን ጀምር', 'Start Official Course', 'Start Course'))}
                    <ExternalLink size={13} />
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/training" search={{ course: track.id }}>
                    {t(text('ወረዳው ጽ/ቤት ተመዝገብ', 'Register for Local Support', 'Register'))}
                    <ArrowUpRight size={13} />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
