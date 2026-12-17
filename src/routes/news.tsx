import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSite } from '@/components/site-shell';
import { NewsCards, PageIntro } from '@/components/content';
import { VideoCards } from '@/components/video-news';
import { copy,categoryLabels,filterNews,pageHead,text } from '@/lib/site-data';
export const Route=createFileRoute('/news')({head:()=>pageHead('News & Events','District updates, digital education, innovation and community events from Wera Woreda Innovation & Technology Office.'),component:News});
function News(){const {t,news,language}=useSite();const [query,setQuery]=useState('');const [category,setCategory]=useState('all');const results=filterNews(news,query,category,language);return <><PageIntro eyebrow={t(text('መረጃ እና እንቅስቃሴ','STAY CONNECTED','Odeeffannoo & Hojjii'))} title={t(copy.latest)} description={t(text('ከአቶቲ ኡሎ ወረዳ የሳይንስ እና ቴክኖሎጂ ጉዞ ጋር አብረው ይቆዩ።',"Follow our district's journey in science, technology and community development.",'Saayinsi, teknolojii fi misooma Wera hordofi.'))}/><section className="site-container page-body"><div className="filter-toolbar"><div className="search-input"><Search size={17}/><input className="field" aria-label={t(copy.search)} placeholder={t(copy.search)} value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-tabs">{(['all','news','event','innovation','announcement'] as const).map(c=><Button key={c} variant={category===c?'default':'ghost'} onClick={()=>setCategory(c)}>{c==='all'?t(copy.all):t(categoryLabels[c as keyof typeof categoryLabels])}</Button>)}</div></div>{results.length?<NewsCards items={results} featuredFirst/>:<div className="empty-state">{t(text('ምንም ዜና አልተገኘም።','No matching news found.','Oduun hin argamne.'))}</div>}<div style={{marginTop:48}}><VideoCards/></div></section></>}
