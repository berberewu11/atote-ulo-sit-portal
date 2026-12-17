import { createFileRoute } from '@tanstack/react-router';
import { useSite } from '@/components/site-shell';
import { PageIntro, downloadPdf } from '@/components/content';
import { Button } from '@/components/ui/button';
import { Download, FileText, GraduationCap, Wrench, Network, Building2, BadgeCheck } from 'lucide-react';
import { pageHead, text, plan2019, initialDocs } from '@/lib/site-data';

export const Route = createFileRoute('/projects')({
  head: () => pageHead(
    'Projects & 2019 Annual Plan',
    'Key ICT infrastructure and administration targets for fiscal year 2019 — Wera Woreda Innovation & Technology Office.'
  ),
  component: Projects,
});

const planIcons = [GraduationCap, Wrench, Network, Building2, BadgeCheck];

function Projects() {
  const { t } = useSite();
  const planDoc = initialDocs.find(d => d.id === 'd0');

  return (
    <div className="projects-page">
      <PageIntro
        eyebrow={t(text('ፕሮጀክቶችና ዕቅዶች', 'PROJECTS & PLANS', 'Hojii & Karoora'))}
        title={t(text('ፕሮጀክቶች እና ዕቅዶች', 'Projects & Plans', 'Hojii & Karoora'))}
        description={t(text(
          'አቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት ለ2019 በጀት ዓመት ያቀዳቸውና ያካሄዳቸው ዋና ፕሮጀክቶች።',
          'Key ICT projects planned and executed by the Wera Woreda Innovation & Technology Office for fiscal year 2019.',
          'Hojii ICT waajjira Wera Woreda bara 2019 karoorfame fi raawwatame.'
        ))}
      />

      <div className="pp-container">

        {/* Section header */}
        <div className="pp-intro-block">
          <span className="pp-label-pill">
            <span className="pp-label-dot" aria-hidden="true"/>
            {t(text('2019 በጀት ዓመት', 'FISCAL YEAR 2019', 'Bara 2019'))}
          </span>
          <h2 className="pp-h2">{t(plan2019.title)}</h2>
          <div className="pp-gradient-bar" aria-hidden="true"/>
          <p className="pp-intro-text">{t(plan2019.intro)}</p>
        </div>

        {/* KPI cards */}
        <div className="pp-kpi-grid">
          {plan2019.targets.map((target, i) => {
            const Icon = planIcons[i] ?? FileText;
            return (
              <article className={`pp-kpi-card pp-kpi-card-${i + 1}`} key={target.title.en}>
                <span className="pp-kpi-glow" aria-hidden="true"/>
                <div className="pp-kpi-top">
                  <span className={`pp-kpi-icon pp-kpi-icon-${i + 1}`}><Icon size={22} color="#fff"/></span>
                  <span className="pp-kpi-num">{t(target.stat)}</span>
                </div>
                <h3 className="pp-kpi-title">{t(target.title)}</h3>
                <p className="pp-kpi-body">{t(target.body)}</p>
                <span className="pp-kpi-bar" aria-hidden="true"/>
              </article>
            );
          })}
        </div>

        {/* Featured document */}
        {planDoc && (
          <div className="pp-doc-card">
            <span className="pp-doc-ring" aria-hidden="true"/>
            <div className="pp-doc-badge">
              <FileText size={28} color="#fff"/>
              <span>PDF</span>
            </div>
            <div className="pp-doc-body">
              <div className="pp-doc-meta-row">
                <span className="pp-doc-meta-pill">{t(text('ዕቅድ', 'Plan', 'Karoora'))}</span>
                <span className="pp-doc-meta-pill">{planDoc.date}</span>
                <span className="pp-doc-meta-pill">{planDoc.size}</span>
              </div>
              <h3 className="pp-doc-title">{t(planDoc.title)}</h3>
              <p className="pp-doc-desc">{t(text(
                'ዋና ዋና ዒላማዎችን፣ ሀብት ምደባዎችን፣ ተቋማዊ ስምምነቶችን እና ዓመቱን ሙሉ ያካሄዳቸውን ስራዎች ያካትታል።',
                'Covers key targets, resource allocations, institutional agreements and all activities conducted throughout the fiscal year.',
                'Galma ijoo, qabeenya ramaddii, waligaltee dhaabbilii fi hojii bara guutuu hamata.'
              ))}</p>
            </div>
            <Button
              className="pp-doc-btn"
              disabled={!planDoc.fileUrl}
              onClick={() => downloadPdf(planDoc)}
            >
              <Download size={17}/>
              <span>{t(text('አውርድ', 'Download', 'Buusi'))}</span>
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}
