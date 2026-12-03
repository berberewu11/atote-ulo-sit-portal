import { createFileRoute } from '@tanstack/react-router';
import { useSite } from '@/components/site-shell';
import { PageIntro, TeamCards } from '@/components/content';
import { nav,text,pageHead } from '@/lib/site-data';
export const Route=createFileRoute('/directorates')({head:()=>pageHead('Directorates','Explore the four teams delivering ICT infrastructure, innovation, software and planning services in Wera District.'),component:Directorates});
function Directorates(){const {t}=useSite();return <><PageIntro eyebrow={t(text('አገልግሎት እና አቅም','SERVICE & EXPERTISE','Tajaajila & Dandeettii'))} title={t(nav[1].label)} description={t(text('አምስት የስራ ዳይሬክቶሬቶች፣ አንድ የጋራ ዓላማ፤ ቴክኖሎጂን ለህዝብ ተደራሽ ማድረግ።','Five dedicated directorates. One shared purpose: making technology work for our community.','Direktoreeti shan. Kaayyoo tokko: teknolojii uummataaf.'))}/><div className="site-container page-body"><TeamCards detailed/></div></>}
