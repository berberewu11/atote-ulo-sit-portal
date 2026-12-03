import { createFileRoute } from '@tanstack/react-router';
import { useSite } from '@/components/site-shell';
import { PageIntro } from '@/components/content';
import { featuredBookNews,images,pageHead,text,ui,newsDate,newsSource } from '@/lib/site-data';
export const Route=createFileRoute('/publications')({head:()=>pageHead('Halabisa Cultural & Linguistic Books','Halabisa for Beginners and Halabisa Word Relations & Formation by journalist Mohammed Mokshe, launched at the Sera Festival symposium.'),component:PublicationDetails});
function PublicationDetails(){const {t}=useSite();return <><PageIntro eyebrow={t(text('የሀላቢሳ ቋንቋ መጽሐፍት','CULTURAL & LINGUISTIC BOOKS','Halabisa Kitaabota'))} title={t(featuredBookNews.title)} description={`${t(newsDate(featuredBookNews))} | ${t(newsSource(featuredBookNews))}`}/><article className="site-container publication-article"><img src={images.launch} alt={t(ui.launchPhoto)}/><p>{t(featuredBookNews.body)}</p><img src={images.author} alt={t(ui.authorPhoto)} loading="lazy"/></article></>}
