import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Mail, Phone, Menu, X, MapPin, ShieldCheck, Globe, Megaphone, Facebook, Home, Building2, Newspaper, FileText, Info, MailIcon, LayoutGrid, Headset, Rocket, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { OfficeAssistant } from './office-assistant';
import { FloatingContactBar } from './floating-contact-bar';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getPublicContent } from '@/lib/editorial.functions';
import { trainingTitle } from '@/lib/office-features';
import { copy, nav, initialNews, initialDocs, type Language, type NewsItem, type DocItem, type LocalText, ui, publicLanguages, defaultLanguage } from '@/lib/site-data';
type SiteContextType = { language:Language;setLanguage:(l:Language)=>void;t:(v:LocalText)=>string;news:NewsItem[];setNews:React.Dispatch<React.SetStateAction<NewsItem[]>>;docs:DocItem[];setDocs:React.Dispatch<React.SetStateAction<DocItem[]>>;demo:boolean;setDemo:(v:boolean)=>void };
const SiteContext = createContext<SiteContextType | null>(null);
export function SiteProvider({children,content}:{children:ReactNode;content?:{news:NewsItem[];docs:DocItem[]}|undefined}) {const [language,setLanguage]=useState<Language>(defaultLanguage);const [news,setNews]=useState(content?.news??[]);const [docs,setDocs]=useState(content?.docs??[]);const [demo,setDemo]=useState(false);useEffect(()=>{if(content){setNews(content.news);setDocs(content.docs);}},[content]);useEffect(()=>{document.documentElement.lang=language==='ha'?'alw':language;},[language]);return <SiteContext.Provider value={{language,setLanguage,t:v=>v[language],news,setNews,docs,setDocs,demo,setDemo}}>{children}</SiteContext.Provider>}
export function LiveSiteProvider({children}:{children:ReactNode}){const load=useServerFn(getPublicContent);const content=useQuery({queryKey:['public-content'],queryFn:()=>load(),staleTime:60000,refetchInterval:1800000,retry:2});const isOffline=content.isError||content.data?.offline;return <SiteProvider content={content.data}>{isOffline&&<p role="status" style={{textAlign:'center',padding:'6px 16px',fontSize:'.82rem',background:'#FFF8E1',color:'#6B4F00',borderBottom:'1px solid #E0A81C'}}>ይዘት ጊዜያዊ ያልተዘዋወረ ሊሆን ይችላል። / Content may be temporarily unavailable.</p>}{children}</SiteProvider>;}
export function useSite(){const value=useContext(SiteContext);if(!value)throw new Error('Site provider is required');return value;}
const NAV_ICONS = [Home, Building2, Newspaper, FileText, Info, MailIcon, LayoutGrid, Headset, Rocket] as const;
export function Brand({footer=false}:{footer?:boolean}) {const {t}=useSite();return <Link to="/" className={`brand ${footer?'brand-footer':''}`}><span className="brand-logo-wrap"><img src="/office-logo.png?v=2" alt={t(copy.name)} className={footer?'brand-logo brand-logo-footer header-logo':'brand-logo header-logo'}/></span><span className="min-w-0"><strong>{t(copy.name)}</strong><small>{t({am:'ሀላባ ዞን · ማዕከላዊ ኢትዮጵያ ክልል',en:'HALABA ZONE · CENTRAL ETHIOPIA REGION',ha:'Halaba · Giddugaleessa Itoophiyaa'})}</small></span></Link>}

// ── PWA install button ────────────────────────────────────────────────────────
function InstallButton() {
  const {language} = useSite();
  const [prompt, setPrompt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(display-mode: standalone)').matches) { setInstalled(true); return; }
    // Pick up the event that was captured at module load in __root.tsx
    if (window.__pwaInstallPrompt) setPrompt(window.__pwaInstallPrompt);
    const handler = (e: Event) => { e.preventDefault(); setPrompt(e); window.__pwaInstallPrompt = e; };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => { setInstalled(true); delete window.__pwaInstallPrompt; });
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (installed) return null;

  const label = language === 'am' ? 'አፑን ይጫኑ' : 'Install App';

  const handleClick = async () => {
    // Always prefer the captured prompt (component state or global fallback)
    const p = prompt ?? (typeof window !== 'undefined' ? window.__pwaInstallPrompt : null);
    if (p) {
      try {
        (p as any).prompt();
        const { outcome } = await (p as any).userChoice;
        if (outcome === 'accepted') { setInstalled(true); delete window.__pwaInstallPrompt; }
      } catch { /* prompt already used or dismissed */ }
      setPrompt(null);
      return;
    }
    // No deferred prompt: guide the user (iOS Safari or already installed) via toast
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const msg = isIos
      ? (language === 'am'
          ? 'Safari → Share ⬆ → "Add to Home Screen" ይምረጡ'
          : 'Safari → Share ⬆ → tap "Add to Home Screen"')
      : (language === 'am'
          ? 'የአሳሹን አድራሻ ሳጥን ላይ ⊕ / Install አዶ ይጫኑ ወይም ሜኑ → "Install app"'
          : 'Click the ⊕ or Install icon in the browser address bar, or open the browser menu → "Install app"');
    toast(msg, { duration: 6000 });
  };

  return (
    <Button variant="outline" size="sm" onClick={handleClick} style={{ gap: 6, fontSize: '.82rem', height: 32, borderColor: '#1F4FB5', color: '#1F4FB5' }}>
      <Download size={13} />{label}
    </Button>
  );
}
export function SiteShell({children}:{children:ReactNode}){const {language,setLanguage,t}=useSite();const [mobile,setMobile]=useState(false);return <><div className="urgent-notice"><div className="site-container"><Megaphone size={14}/>{t({am:"የኢትዮ ኮደርስ (Ethio Coders) ነጻ የዲጂታል ስልጠና ምዝገባ ተጀምሯል!",en:"Ethio Coders free digital skills training registration is now open!",ha:"Ethio Coders leenjii dijitaalaa bilisaa galmeen jalqabame!"})}<Button asChild variant="link" size="sm"><Link to="/training" search={{ course: undefined }}>{t(trainingTitle)}<ArrowUpRight/></Link></Button></div></div><div className="topbar"><div className="site-container topbar-inner"><span className="topbar-region"><ShieldCheck size={14}/>{t(copy.region)}</span><div className="topbar-contact"><a href="tel:+251927904461"><Phone size={13}/>+251 927 904 461</a><a href="mailto:atotiiulloscitech@gmail.com"><Mail size={13}/>atotiiulloscitech@gmail.com</a><a href="https://www.facebook.com/AUWSITO" target="_blank" rel="noreferrer" className="topbar-fb"><Facebook size={13}/>@AUWSITO</a></div><div className="language-control" role="group" aria-label={t(ui.language)}><Globe size={15}/>{publicLanguages.map((l,i)=><span className="language-option" key={l}>{i>0&&<span className="language-divider" aria-hidden="true">|</span>}<Button variant="ghost" lang={l} aria-pressed={language===l} onClick={()=>setLanguage(l)}>{l==='am'?'አማርኛ':'English'}</Button></span>)}</div></div></div><header className="main-header"><div className="site-container header-inner"><Brand/><div className="header-right-cluster"><div className="header-official"><span className="official-dot"/>{language==='am'?'ይፋዊ የመንግስት ድረ ገጽ':language==='en'?'OFFICIAL GOVERNMENT WEBSITE':'Mootummaa Marsariitii'}</div><InstallButton/><Button asChild className="staff-login-btn"><Link to="/admin" onClick={()=>setMobile(false)}><span className="staff-login-icon-l" aria-hidden="true"><ShieldCheck size={15}/></span>{t(copy.admin)}<span className="staff-login-icon-r" aria-hidden="true"><ArrowUpRight size={14}/></span></Link></Button></div><Button variant="ghost" size="icon" className="mobile-menu" aria-label={t(ui.toggleNavigation)} aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</Button></div><div className={`navigation ${mobile?'navigation-open':''}`}><nav className="site-container nav-inner" aria-label={t(ui.navigation)}><div className="nav-links">{nav.map((n,i)=>{const Icon=NAV_ICONS[i];return <Link key={n.path} to={n.path} activeOptions={{exact:true}} activeProps={{className:'nav-active'}} onClick={()=>setMobile(false)} className={`nav-item-${i+1}`}>{Icon&&<span className="nav-icon-bubble" aria-hidden="true"><Icon size={15} strokeWidth={2}/></span>}{t(n.label)}</Link>;})}</div></nav></div></header><main>{children}</main><OfficeAssistant/><FloatingContactBar/><footer className="site-footer"><div className="site-container footer-grid"><div><Brand footer/><p>{t(copy.region)}<br/>{t({am:'ቴክኖሎጂን ለሁሉም ተደራሽ ማድረግ።',en:'Making technology accessible to everyone.',ha:'Teknolojii nama maraaf dhiheessuu.'})}</p></div><div><h3>{t({am:'ፈጣን አገናኞች',en:'Quick links',ha:'Hidhaa Saffisaa'})}</h3>{nav.slice(1,5).map(n=><Link key={n.path} to={n.path}>{t(n.label)}</Link>)}</div><div><h3>{t(nav[5].label)}</h3><a href="tel:+251927904461"><Phone size={15}/>+251 927 904 461</a><a href="mailto:atotiiulloscitech@gmail.com"><Mail size={15}/>atotiiulloscitech@gmail.com</a><p><MapPin size={15}/>{t(ui.location)}</p><div className="footer-social"><a href="https://www.facebook.com/AUWSITO" target="_blank" rel="noreferrer"><Facebook size={13}/>@AUWSITO</a><a href="https://halaba.gov.et" target="_blank" rel="noreferrer">halaba.gov.et</a></div></div><div><h3>{t({am:'የስራ ሰዓት',en:'Office hours',ha:'Sa’aatii Hojii'})}</h3><p>{t({am:'ሰኞ – አርብ',en:'Monday – Friday',ha:'Wiixata – Jimaata'})}<br/>2:30 – 11:30 {t({am:'የኢትዮጵያ ሰዓት',en:'Ethiopian time',ha:'Sa’aatii Itoophiyaa'})}</p><span className="footer-tag"><ShieldCheck size={14}/>{t({am:'ለህዝብ አገልግሎት',en:'Committed to public service',ha:'Uummataaf Tajaajila'})}</span></div></div><div className="site-container footer-bottom"><span>© 2026 {t(copy.name)}</span><span>{t(ui.motto)}</span></div></footer></>}
