import { useState, useEffect, useRef } from 'react';
import { ArrowRight, CalendarDays, Eye, Network, Lightbulb, CodeXml, Users, Download, FileText, Clipboard, UserCircle2, CheckCircle2 } from 'lucide-react';
import { useSite } from './site-shell';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { ShareButtons } from './share-buttons';
import { supabase } from '@/integrations/supabase/client';
import { copy, categoryLabels, teams, type NewsItem, type DocItem, type LocalText, ui, documentTypes, newsDate, newsSource } from '@/lib/site-data';

export function PageIntro({eyebrow,title,description}:{eyebrow:string;title:string;description?:string}){return <section className="page-intro"><span className="page-intro-ring1" aria-hidden="true"/><span className="page-intro-ring2" aria-hidden="true"/><div className="site-container page-intro-inner"><div className="page-intro-label"><span className="page-intro-label-line" aria-hidden="true"/>{eyebrow}</div><h1 className="page-intro-h1">{title}</h1>{description&&<p className="page-intro-sub">{description}</p>}</div></section>}

export function NewsCards({items,featuredFirst=false}:{items:NewsItem[];featuredFirst?:boolean}){const {t}=useSite();const [selected,setSelected]=useState<NewsItem|null>(null);return <><div className="news-grid">{items.map((n,i)=><article className={`news-card ${featuredFirst&&i===0?'news-featured':''}`} key={n.id}><div className="news-image"><img src={n.image} alt={t(n.title)} loading="lazy"/><span className={`category category-${n.category}`}>{t(categoryLabels[n.category])}</span></div><div className="news-card-body"><div className="news-meta"><span><CalendarDays size={13}/>{t(newsDate(n))}{n.source&&` | ${t(newsSource(n))}`}</span><span><Eye size={13}/>{n.views}</span></div><h3>{t(n.title)}</h3><p>{t(n.body)}</p><Button variant="link" onClick={()=>{setSelected(n);}}>{t(copy.read)}<ArrowRight/></Button></div></article>)}</div><Dialog open={!!selected} onOpenChange={open=>!open&&setSelected(null)}><DialogContent className="reader-dialog" closeLabel={t(ui.close)}><DialogTitle>{selected&&t(selected.title)}</DialogTitle><DialogDescription>{selected&&t(newsDate(selected))}{selected?.source&&` | ${t(newsSource(selected))}`} · {selected&&t(categoryLabels[selected.category])}</DialogDescription>{selected&&<><img className={`reader-image ${selected.id==='halabisa-books'?'reader-launch':''}`} src={selected.image} alt={t(selected.title)}/><p className="reader-body">{t(selected.body)}</p><ShareButtons title={t(selected.title)}/>{selected.sample!==false&&<p className="sample-note">{t({am:'ይህ ለማሳያ የቀረበ ዜና ነው።',en:'Sample editorial content for demonstration.',ha:'Oduu fakkeenyaa.'})}</p>}</>}</DialogContent></Dialog></>}

// ── Directorate keys matching the seed ───────────────────────────────────────
const DIR_KEYS = ['ict','software','science','hr','planning'];
const UNIT_COLORS = [
  {c:'#1F4FB5',c2:'#5C8CF0',t:'#1A3F94'},
  {c:'#5B4BC4',c2:'#8E7FE6',t:'#3F3192'},
  {c:'#E0A81C',c2:'#F6D26E',t:'#7A5500'},
  {c:'#0E8F7A',c2:'#45C9AE',t:'#0B6B5C'},
  {c:'#2F8F2A',c2:'#78C93F',t:'#1F6E1C'},
];
export const teamIcons = [Network,Lightbulb,CodeXml,Users,Clipboard];

type Member = {id:string;kind:'lead'|'expert';position_am:string;position_en:string;name_am:string|null;name_en:string|null;photo_url:string|null;sort_order:number;};

function MemberAvatar({m,size=88,col}:{m:Member;size?:number;col:{c:string;c2:string}}){
  if(m.photo_url) return <img src={m.photo_url} alt="" style={{width:size,height:size,borderRadius:'50%',objectFit:'cover',border:'4px solid #fff',boxShadow:'0 4px 16px rgba(0,0,0,.2)',flexShrink:0}} />;
  return <span style={{width:size,height:size,borderRadius:'50%',background:`linear-gradient(135deg,${col.c}33,${col.c2}33)`,border:'4px solid #fff',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:'0 4px 16px rgba(0,0,0,.12)'}}><UserCircle2 size={size*0.5} style={{color:col.c}}/></span>;
}

export function TeamCards({detailed=false}:{detailed?:boolean}){
  const {t,language}=useSite();
  const [selected,setSelected]=useState<number|null>(null);
  const [membersByDir,setMembersByDir]=useState<Record<string,Member[]>>({});

  useEffect(()=>{
    (async()=>{
      const {data}=await (supabase as any).from('team_members').select('*').order('sort_order');
      if(!data) return;
      const map:Record<string,Member[]>={};
      (data as Member[]).forEach(m=>{(map[m['directorate_key' as keyof typeof m] as string]??=[]).push(m);});
      setMembersByDir(map);
    })();
  },[]);

  const selectedTeam=selected===null?undefined:teams[selected];
  const selectedKey=selected===null?undefined:DIR_KEYS[selected];
  const col=(i:number)=>UNIT_COLORS[i]??UNIT_COLORS[0]!;

  const name=(m:Member)=>language==='am'?(m.name_am||m.name_en||null):(m.name_en||m.name_am||null);
  const pos=(m:Member)=>language==='am'?m.position_am:m.position_en;
  const placeholder=(m:Member)=>({am:'ስም ይጨምሩ',en:'Name coming soon',ha:'Maqaa Galchi'});

  return <>
    <div className="tc-grid">{teams.map((team,i)=>{
      const Icon=teamIcons[i]??Network;
      const {c,c2,t:tc}=col(i);
      return <article key={team.icon} className="tc-card" style={{'--c':c,'--c2':c2,'--t':tc} as React.CSSProperties}>
        <span className="tc-glow" aria-hidden="true"/>
        <span className="tc-watermark" aria-hidden="true">0{i+1}</span>
        <span className="tc-icon-box"><Icon size={32} color="#fff"/></span>
        <h3 className="tc-title">{t(team.title)}</h3>
        <p className="tc-desc">{t(team.description)}</p>
        {detailed&&<button className="tc-read-btn" onClick={()=>setSelected(i)}>
          {t(copy.read)}
          <span className="tc-read-arrow" aria-hidden="true"><ArrowRight size={15}/></span>
        </button>}
        <span className="tc-bottom-bar" aria-hidden="true"/>
      </article>;
    })}</div>

    <Dialog open={selected!==null} onOpenChange={v=>!v&&setSelected(null)}>
      <DialogContent className="tc-modal" closeLabel={t(ui.close)}>
        {selectedTeam&&selectedKey&&(()=>{
          const i=selected!;
          const {c,c2,t:tc}=col(i);
          const Icon=teamIcons[i]??Network;
          const dirMembers=(membersByDir[selectedKey]??[]);
          const lead=dirMembers.find(m=>m.kind==='lead');
          const experts=dirMembers.filter(m=>m.kind==='expert');
          const duties: string[] = 'duties' in selectedTeam ? t((selectedTeam as any).duties).split(' · ') : [];
          return <>
            <div className="tc-modal-topbar" style={{background:`linear-gradient(90deg,${c},${c2})`}}/>
            <div className="tc-modal-header">
              <span className="tc-modal-icon" style={{background:`linear-gradient(135deg,${c},${c2})`,boxShadow:`0 8px 20px ${c}66`}}><Icon size={28} color="#fff"/></span>
              <div>
                <DialogTitle className="tc-modal-title" style={{color:'#12306B'}}>{t(selectedTeam.title)}</DialogTitle>
                <div className="tc-modal-gradient-bar" style={{background:`linear-gradient(90deg,${c},${c2})`}}/>
              </div>
            </div>
            <DialogDescription className="tc-modal-intro">{t(selectedTeam.description)}</DialogDescription>

            {duties.length>0&&<div className="tc-duties-grid">
              {duties.map((d,idx)=><div key={idx} className="tc-duty-card" style={{'--c':c,'--c2':c2} as React.CSSProperties}>
                <span className="tc-duty-icon" style={{background:`linear-gradient(135deg,${c},${c2})`}}><CheckCircle2 size={14} color="#fff"/></span>
                <span>{d}</span>
              </div>)}
            </div>}

            <div className="tc-team-section">
              <div className="tc-team-heading">{t({am:'የዳይሬክቶሬቱ ቡድን',en:'Directorate Team',ha:'Garee Direktoreeti'})}<span className="tc-team-bar" style={{background:`linear-gradient(90deg,${c},${c2})`}}/></div>

              {/* Lead card */}
              {lead&&<div className="tc-lead-card" style={{background:`linear-gradient(135deg,${c},${c2})`}}>
                <MemberAvatar m={lead} size={96} col={{c,c2}}/>
                <div className="tc-lead-info">
                  <span style={{fontWeight:800,fontSize:'1.2rem',color:'#fff'}}>{name(lead)??t(placeholder(lead))}</span>
                  <span style={{fontSize:'.92rem',color:'rgba(255,255,255,.92)',marginTop:4}}>{pos(lead)}</span>
                  <span className="tc-lead-pill" style={{background:i===2?'#12306B':'#E0A81C',color:i===2?'#fff':'#12263F'}}>{t({am:'ቡድን መሪ',en:'Team Lead',ha:'Hogganaa Garee'})}</span>
                </div>
              </div>}
              {!lead&&<div className="tc-lead-card" style={{background:`linear-gradient(135deg,${c},${c2})`}}>
                <MemberAvatar m={{id:'',kind:'lead',position_am:'',position_en:'',name_am:null,name_en:null,photo_url:null,sort_order:0}} size={96} col={{c,c2}}/>
                <div className="tc-lead-info">
                  <span style={{fontWeight:800,fontSize:'1.1rem',color:'rgba(255,255,255,.7)'}}>{t({am:'ስም ይጨምሩ',en:'Name coming soon',ha:'Maqaa Galchi'})}</span>
                  <span className="tc-lead-pill" style={{background:'#E0A81C',color:'#12263F'}}>{t({am:'ቡድን መሪ',en:'Team Lead',ha:'Hogganaa'})}</span>
                </div>
              </div>}

              {/* Expert cards */}
              {(experts.length>0||dirMembers.length===0)&&<div className="tc-experts-grid">
                {experts.map(m=><div key={m.id} className="tc-expert-card" style={{'--c':c,'--c2':c2,'--t':tc} as React.CSSProperties}>
                  <MemberAvatar m={m} size={88} col={{c,c2}}/>
                  <span style={{fontWeight:800,fontSize:'1.02rem',color:'#12263F',textAlign:'center'}}>{name(m)??t(placeholder(m))}</span>
                  <span style={{fontSize:'.86rem',color:'#4F6075',textAlign:'center',lineHeight:1.6}}>{pos(m)}</span>
                  <span className="tc-expert-pill" style={{'--c':c,'--t':tc} as React.CSSProperties}>{t({am:'ባለሙያ',en:'Expert',ha:'Ogeessa'})}</span>
                </div>)}
              </div>}
            </div>
          </>;
        })()}
      </DialogContent>
    </Dialog>
  </>;
}

export function StatCounter({value,label,suffix=''}:{value:number;label:LocalText;suffix?:string}){const {t}=useSite();const [count,setCount]=useState(0);const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const observer=new IntersectionObserver(entries=>{if(!entries[0]?.isIntersecting)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced){setCount(value);observer.disconnect();return;}let step=0;const timer=setInterval(()=>{step++;setCount(Math.round(value*step/25));if(step>=25)clearInterval(timer);},30);observer.disconnect();});if(ref.current)observer.observe(ref.current);return()=>observer.disconnect();},[value]);return <div className="stat" ref={ref}><strong>{count}{suffix}</strong><span>{t(label)}</span></div>}
export function downloadPdf(doc:DocItem){if(!doc.fileUrl)return;const a=document.createElement('a');a.href=doc.fileUrl;a.download=`wera-${doc.id}.pdf`;a.target='_blank';a.rel='noopener';a.click();}
export function DocumentRows({items:overrideItems}:{items?:DocItem[]}){const {docs,t}=useSite();const items=overrideItems??docs;return <div className="document-list">{items.map(d=><article className="document-row" key={d.id}><span className="document-icon"><FileText/><small>PDF</small></span><div className="min-w-0"><span className="eyebrow">{t(documentTypes[d.type]??{am:d.type,en:d.type,ha:d.type})}</span><h3>{t(d.title)}</h3><p>{d.date} · {d.size==='1 page'?t(ui.pageSize):d.size}{d.sample&&<> · {t({am:'የማሳያ ሰነድ',en:'Sample document',ha:'Sanada fakkeenyaa'})}</>}</p></div><Button variant="outline" disabled={!d.fileUrl} onClick={()=>downloadPdf(d)}><Download/><span>{t(copy.download)}</span></Button></article>)}</div>}
