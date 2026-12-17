import pepper from '@/assets/halaba-pepper-market.jpg.asset.json';
import hats from '@/assets/halaba-kome-hats.jpg.asset.json';
import school from '@/assets/school-computer-lab.jpg';
import headPhoto from '@/assets/office-head.jpg.asset.json';
import authorPhoto from '@/assets/halabisa-author.jpg.asset.json';
import launchPhoto from '@/assets/halabisa-book-launch.jpg.asset.json';
export const images = { pepper: pepper.url, hats: hats.url, school, head: headPhoto.url, author: authorPhoto.url, launch: launchPhoto.url };
export type Language = 'am' | 'en' | 'ha';
export type LocalText = Record<Language, string>;
export const text = (am: string, en: string, ha: string): LocalText => ({am,en,ha});
export const publicLanguages = ['am', 'en'] as const;
export const defaultLanguage = 'am' as const;
export const ui = {
 language: text('ቋንቋ', 'Language', 'Afaan'),
 navigation: text('ዋና አሰሳ', 'Main navigation', 'Menu'),
 toggleNavigation: text('የአሰሳ ዝርዝር ክፈት / ዝጋ', 'Toggle navigation', 'Menu'),
 signOut: text('ውጣ', 'Sign out', "Ba'i"),
 edit: text('አርትዕ', 'Edit', 'Fooyyessi'),
 delete: text('ሰርዝ', 'Delete', 'Haqi'),
 close: text('ዝጋ', 'Close', 'Cufi'),
 district: text('አቶቲ ኡሎ ወረዳ', 'Atoti Ulo Woreda', 'Atoti Ulo'),
 location: text('ሀላባ ዞን፣ ማዕከላዊ ኢትዮጵያ ክልል', 'Halaba Zone, Central Ethiopia Region', 'Halaba Zoona, Giddugaleessa Itoophiyaa'),
 motto: text('ሳይንስ። ግንኙነት። እድገት።', 'Science. Connection. Progress.', 'Saayinsi'),
 officeMessage: text('የጽ/ቤቱ ኃላፊ መልዕክት', 'Message from the Head of Office', 'Ergaa Waajjira'),
 headPhoto: text('አብዱልቃድር ሼህ አህመድ ሰይድ፣ የጽ/ቤቱ ኃላፊ', 'Abdulkadir Sheik Ahmed Seyid, Head of Office', 'Hogganaa Waajjirichaa'),
 authorPhoto: text('ጋዜጠኛ መሐመድ ሞክሼ ከመጽሐፍቱ ጋር', 'Journalist Mohammed Mokshe with his books', 'Mohammed Mokshe'),
 launchPhoto: text('ባለስልጣናትና ደራሲው በሀላቢሳ መጽሐፍት ምረቃ ላይ', 'Officials and the author at the Halabisa book launch', 'Kitaabota Eebba'),
 pepperPhoto: text('የሀላባ የበርበሬ ገበያ', 'Halaba red pepper market', 'Halaba'),
 hatsPhoto: text('ባህላዊ የሀላባ ቆሜ ባርኔጣዎች', 'Traditional handwoven Halaba Kome hats', 'Kome'),
 pageSize: text('1 ገጽ', '1 page', 'Fuula 1'),
 staff: text('አቶቴ ኡሎ / ሰራተኞች', 'ATOTE ULO / STAFF', 'Atote Ulo'),
};
export const documentTypes: Record<string, LocalText> = {
 Policy: text('መመሪያ', 'Policy', 'Qajeelfama'),
 Form: text('ቅጽ', 'Form', 'Unka'),
 Report: text('ሪፖርት', 'Report', 'Gabaasa'),
 Guide: text('መምሪያ', 'Guide', 'Qajeelfama'),
 Plan: text('ዕቅድ', 'Plan', 'Karoora'),
 Tender: text('ጨረታ', 'Tender', 'Birrii'),
 Vacancy: text('ክፍት የስራ ቦታ', 'Vacancy', 'Hojii Banaa'),
};
export function newsDate(item: NewsItem): LocalText {
 return item.id === 'halabisa-books' && item.date === 'ጥር 2/2018 ዓ.ም'
  ? text(item.date, 'Tir 2, 2018 E.C.', item.date)
  : text(item.date, item.date, item.date);
}
export function newsSource(item: NewsItem): LocalText {
 const source = item.source ?? '';
 return text(source, source === 'ሀላባ ቲቪ' ? 'Halaba TV' : source, source);
}
export const nav = [
 {path:'/' as const,label:text('መነሻ ገጽ','Home','Mana')},
 {path:'/directorates' as const,label:text('የስራ ክፍሎች','Directorates','Hojjii Kutaa')},
 {path:'/news' as const,label:text('ዜና እና እንቅስቃሴዎች','News & Events','Oduu & Hojjii')},
 {path:'/documents' as const,label:text('ሰነዶች','Documents','Sanadoota')},
 {path:'/about' as const,label:text('ስለ እኛ','About Us','Ninke Waa')},
 {path:'/contact' as const,label:text('ያግኙን','Contact Us','Ninke Quunnami')},
 {path:'/services' as const,label:text('አገልግሎቶች','Services','Tajaajila')},
 {path:'/support' as const,label:text('የአገልግሎት ጥያቄ','IT Support','IT Deeggarsa')},
 {path:'/projects' as const,label:text('ፕሮጀክቶች እና ዕቅዶች','Projects & Plans','Hojii & Karoora')},
] as const;
export const copy = {
 name:text('በሀላባ ዞን የአቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት','Halaba Zone, Atoti Ulo Woreda Innovation & Technology Office','Halaba Zone, Atoti Ulo Woreda Innovation & Technology Office'),
 region:text('ማዕከላዊ ኢትዮጵያ ክልል · ሀላባ ዞን','Central Ethiopia Region · Halaba Zone','Giddugaleessa Itoophiyaa · Halaba Zoona'),
 admin:text('የአስተዳደር መግቢያ','Staff Login','Hojjataa Seeni'),
 read:text('ተጨማሪ ያንብቡ','Read more','Dabalata Dubbisi'),
 allNews:text('ሁሉንም ዜናዎች ይመልከቱ','View all news','Oduu Mara Ilaali'),
 latest:text('ወቅታዊ ዜናዎች እና እንቅስቃሴዎች','Latest news & activities','Oduu & Hojjii Haaraa'),
 services:text('ዋና ዋና አገልግሎቶቻችን','Our core services','Tajaajila Ninke'),
 download:text('አውርድ','Download','Buusi'),
 search:text('ዜና ይፈልጉ…','Search news…','Oduu Barbaadi…'),
 all:text('ሁሉም','All','Mara'),
 send:text('መልዕክት ላክ','Send message','Ergaa Ergi'),
 heritage:text("ባህላችን፣ የነገ መሰረታችን","Our heritage. Our foundation.","Aadaa Ninke. Bu'uura Ninke."),
};
export type NewsItem = { id:string; title:LocalText; category:'news'|'event'|'innovation'|'announcement'; date:string; image:string; imagePath?:string; body:LocalText; views:number; source?:string; sample?:boolean; published?:boolean };
export const featuredBookNews:NewsItem={id:'halabisa-books',category:'innovation',date:'ጥር 2/2018 ዓ.ም',source:'ሀላባ ቲቪ',sample:false,image:images.launch,views:0,title:text('በሀላባ ቲቪ ጋዜጠኛ መሐመድ ሞክሼ የተዘጋጁ ሁለት መፅሓፎች ምረቃ ተካሄደ','Two books by Halaba TV journalist Mohammed Mokshe launched','Halaba TV Gaazexeessaa Mohammed Mokshe Kitaabota Lama Eebbifaman'),body:text("በሀላባ ቲቪ ጋዜጠኛ መሐመድ ሞክሼ የተዘጋጁ ሁለት መፅሓፎች ምረቃ በዛሬው ዕለት ተካሄደ።\n\nመፅሓፎቹ የተመረቁት የሴራ በዓልን ምክንያት በማድረግ በተካሄደው የባህልና ቋንቋ ስምፖዚየም መድረክ ነው።\n\nየተመረቁት መፅሓፎች 'ሀላቢሳን ለጀማሪዎች' እና 'የሀላቢሳ ቃላት ዝምድናና ምስረታ' በሚል ርዕስ የተዘጋጁ መፃሕፍት ናቸው።\n\nበምረቃው ላይ የሀላባ ዞን ዋና አስተዳዳሪ አቶ ሙህዲን ሁሴን፣ የማዕከላዊ ኢትዮጵያ ክልል በምክትል ርዕሰ-መስተዳድር ማዕረግ የመሠረተ ልማት ክላስተር አስተባባሪና የትራንስፖርትና መንገድ ልማት ቢሮ ሀላፊ ዶ/ር መሐመድ ኑርዬ፣ የኢፌዲሪ ሴቶችና ማሕበራዊ ጉዳዮች ሚኒስቴር ሚንስትር ዴኤታ ወ/ሮ ሕክማ ኸይረዲን፣ የኢፌዲሪ ስራና ክህሎት ሚንስቴር ሚንስትር ዴኤታ ወ/ሮ ነቢሃ መሐመድናስር መፅሓፎቹን በይፋ መርቀዋል።\n\nበምረቃው መርሐግብር የፌዴራልና የክልል አመራሮች፣ የከፍተኛ ትምህርት ተቋማት ተጋባዥ ምሁራን፣ የሀላባ ተወላጆች፣ ከአራቱም መዋቅር የመጡ ጥሪ የተደረገላቸው እንግዶችና ባለድርሻ አካላት ተሳትፈዋል።",'Two books by Halaba TV journalist Mohammed Mokshe were officially launched at the Cultural and Language Symposium held for the Sera Festival. The titles are Halabisa for Beginners and Halabisa Word Relations & Formation. The books were inaugurated by Halaba Zone Chief Administrator Ato Muhidin Hussen; Dr. Mohammed Nuriye, Central Ethiopia Region infrastructure cluster coordinator with the rank of deputy president and head of the Transport and Road Development Bureau; W/ro Hikma Kheyredin, State Minister of Women and Social Affairs; and W/ro Nebiha Mohammednasir, State Minister of Labor and Skills. Federal and regional leaders, invited scholars from higher education institutions, members of the Halaba community, guests from all four administrative structures and stakeholders participated.','Halaba TV gaazexeessaa Mohammed Mokshe kitaabota lama Sera Ayyaana Aadaa fi Afaan Simpooziyeemii irratti eebbifaman. Kitaabota: Halabisa Jalqabdootaaf fi Halabisa Jechoota Walitti Dhufeenya fi Uumama. Muhdin Hussein, Dr. Mohammed Nuriye, Hikma Kheyredin fi Nebiha Mohammednasir kitaabota eebbisan. Hoggantoota federaalaa fi naannoo, hayyoota barnoota olaanaa, uummata Halaba fi keessummoonni hirmaatan.')};
export const initialNews: NewsItem[] = [featuredBookNews,
 {id:'1',title:text('የስኩል-ኔት አገልግሎት በአቶቲ ኡሎ ወረዳ ትምህርት ቤቶች እየተስፋፋ ነው','School-Net connects more Wera classrooms','School-Net Wera Barnoota Walitti Hidha'),category:'news',date:'2026-11-12',image:school,views:248,body:text('በአቶቲ ኡሎ ወረዳ የዲጂታል ትምህርት ተደራሽነትን ለማስፋፋት የስኩል-ኔት አገልግሎት ማሻሻያ ስራዎች ተካሂደዋል። የኮምፒውተር ጥገና፣ የኔትወርክ ማጠናከሪያ እና የመምህራን ስልጠና የፕሮግራሙ አካል ናቸው።',"This sample update highlights the district's School-Net program, bringing digital learning closer to students through computer maintenance, improved connectivity and teacher training. The office works with schools to make technology a practical part of everyday learning.",'School-Net barattootaaf barnoota dijitaalaa dhiheessa. Kompiitara suphuu, walqunnamtii fooyyessuu fi barsiisota leenjisuun hojii kana keessatti hammatama.')},
 {id:'2',title:text('የዲጂታል ክህሎት ስልጠና ለወጣቶች ተሰጠ','Digital skills workshop for local youth','Dargaggootaaf Leenjii Dijitaalaa'),category:'event',date:'2026-11-08',image:school,views:186,body:text('የፈጠራ ስራዎች ድጋፍ ቡድን ለወጣቶች በመሰረታዊ የኮምፒውተር አጠቃቀም እና በኢንተርኔት ደህንነት ላይ ስልጠና ሰጥቷል።','A sample community workshop covers basic computer skills, responsible internet use and practical digital tools for young people.','Dargaggootaaf kompiitara fayyadamuu fi nageenya interneetii irratti leenjii kenname.')},
 {id:'3',title:text('የሀላባ ባህላዊ ሀብትን በቴክኖሎጂ ማስተዋወቅ','Celebrating Halaba heritage through technology','Aadaa Halaba Teknolojiin Beeksisuu'),category:'innovation',date:'2026-11-04',image:hats.url,views:321,body:text("የቆሜ ባርኔጣ ጥበብ እና የበርበሬ ገበያ የሀላባ ማንነት አካል ናቸው። ዲጂታል መረጃ የባህላዊ ሀብታችንን ተደራሽነት ለማስፋት አስፈላጊ ነው።","Halaba's Kome hat craftsmanship and vibrant pepper markets carry generations of knowledge. This sample initiative explores digital documentation to celebrate local artisans and connect cultural heritage with new audiences.","Kome baarneexaa fi gabaan berberee aadaa Halabaati. Teknolojiin aadaa kana beeksisuu fi eeguu danda'a.")},
];
export const categoryLabels = { news:text('ዜና','News','Oduu'), event:text('እንቅስቃሴ','Events','Hojjii'), innovation:text('ፈጠራ','Innovation','Kalaqa'), announcement:text('ማስታወቂያ','Announcement','Beeksisa') };
export const teams = [
 {icon:'network',title:text('የኢኮቴ መሠረተ ልማት ዝርጋታና አስተዳደር ዳይሬክቶሬት','ICT Infrastructure Deployment & Administration Directorate','ICT Direktoreeti'),description:text('ስኩል-ኔት እና ወረዳ-ኔት ዝርጋታና ጥገና፣ የኔትወርክና የኮምፒውተር መሳሪያዎች ጥገና፣ የገጠር መረጃ ማዕከላት ማስፋፋትና ማስተዳደር።','School-Net and Woreda-Net deployment and repair; network and computer equipment maintenance; expanding and managing rural information centers.','School-Net fi Wereda-Net babal\'isuu fi suphaa.'),duties:text('ስኩል-ኔት እና ወረዳ-ኔት ዝርጋታና ጥገና · የኔትወርክና የኮምፒውተር መሳሪያዎች ጥገና · የገጠር መረጃ ማዕከላት ማስፋፋትና ማስተዳደር · የኢንተርኔት ግንኙነት አስተማማኝነት ክትትል · የኢኮቴ መሳሪያዎች ክምችትና ጥበቃ','School-Net and Woreda-Net deployment and repair; network and computer equipment maintenance; expanding and managing rural information centers; monitoring internet connectivity; ICT equipment inventory and protection','School-Net fi Wereda-Net babal\'isuu fi suphuu; meeshaa network suphuu; giddugala odeeffannoo baadiyyaa bulchuu.')},
 {icon:'code',title:text('የሶፍትዌርና ድህረ-ገጽ ልማትና አስተዳደር ዳይሬክቶሬት','Software & Website Development and Administration Directorate','Software Direktoreeti'),description:text('የመንግስት ዲጂታል አገልግሎት ሲስተሞችን ማልማትና ማስተዳደር፣ ድህረ-ገጽና ዳታቤዝ አስተዳደር፣ የመረጃ ደህንነትና ምትኬ።','Developing and managing government digital service systems; website and database administration; information security and backups.','Sirnaalee tajaajila dijitaalaa guddisuu fi bulchuu.'),duties:text('የመንግስት ዲጂታል አገልግሎት ሲስተሞችን ማልማትና ማስተዳደር · ድህረ-ገጽና ዳታቤዝ አስተዳደር · የመረጃ ደህንነትና ምትኬ · ዲጂታል ቀበሌና ወረቀት-አልባ አገልግሎት · የቴክ ድጋፍ ጥያቄዎች ምላሽ','Developing and managing government digital service systems; website and database administration; information security and backups; Digital Kebele and paperless services; responding to tech support requests','Sirnaalee dijitaalaa guddisuu fi bulchuu; marsariitii fi daataabaasii; nageenya odeeffannoo.')},
 {icon:'bulb',title:text('የሳይንስና ቴክኖሎጂ ፈጠራ ስራዎች ድጋፍ፣ ክትትልና አቅም ግንባታ ዳይሬክቶሬት','Science & Technology Innovation Support, Monitoring and Capacity Building Directorate','Saayinsii & Kalaqa Direktoreeti'),description:text('የፈጠራ ባለሙያዎችን መለየትና መደገፍ፣ የወጣቶች ኢኖቬሽን ላብ አስተዳደር፣ ዲጂታል ክህሎት ስልጠና።','Identifying and supporting innovators; running the Youth Innovation Lab; digital skills training; monitoring technology transfer.','Calqabsitoota adda baasuu fi deeggaruu; Youth Innovation Lab bulchuu.'),duties:text('የፈጠራ ባለሙያዎችን መለየትና መደገፍ · የወጣቶች ኢኖቬሽን ላብ አስተዳደር · ዲጂታል ክህሎት ስልጠና · የቴክኖሎጂ ሽግግርና ማላመድ ክትትል · ከትምህርት ተቋማትና ምርምር ተቋማት ጋር ትስስር','Identifying and supporting innovators; running the Youth Innovation Lab; digital skills training; monitoring technology transfer and adaptation; links with education and research institutions','Calqabsitoota adda baasuu fi deeggaruu; Youth Innovation Lab bulchuu; leenjii dijitaalaa kennuu.')},
 {icon:'users',title:text('የሰው ሀብት አስተዳደርና ልማት ዳይሬክቶሬት','Human Resource Management & Development Directorate','Humna Namaa Direktoreeti'),description:text('የሰራተኞች ቅጥር፣ ምደባና ዝውውር አስተዳደር፣ የሰራተኞች አፈጻጸም ግምገማ፣ አቅም ግንባታና ስልጠና ዕቅድ።','Staff recruitment, placement and transfer; performance appraisal; capacity building and training plans.','Hojjettoota qacaruu, kaa\'umsaa fi jijjiiruu; madaalii raawwii.'),duties:text('የሰራተኞች ቅጥር፣ ምደባና ዝውውር · የሰራተኞች አፈጻጸም ግምገማ · አቅም ግንባታና ስልጠና ዕቅድ · የሰራተኞች መረጃና ማህደር አያያዝ · ስነ-ምግባርና ዲሲፕሊን ክትትል','Staff recruitment, placement and transfer; performance appraisal; capacity building and training plans; staff records management; ethics and discipline follow-up','Hojjettoota qacaruu; madaalii raawwii; karoora leenjii; galmee hojjettoota.')},
 {icon:'clipboard',title:text('የልማት ዕቅድና በጀት ዝግጅት አስተዳደር ዳይሬክቶሬት','Development Planning & Budget Preparation Administration Directorate','Karoora Guddinaa Direktoreeti'),description:text('ዓመታዊ የስራ ዕቅድ ማዘጋጀት፣ በጀት ዝግጅትና አጠቃቀም ክትትል፣ የዕቅድ አፈጻጸም ሪፖርት።','Preparing the annual work plan; budget preparation and usage monitoring; plan performance monitoring and reporting.','Karoora hojii waggaa qopheessuu; bajata qopheessuu fi fayyadama hordofuu.'),duties:text('ዓመታዊ የስራ ዕቅድ ማዘጋጀት · በጀት ዝግጅትና አጠቃቀም ክትትል · የዕቅድ አፈጻጸም ሪፖርት · የፕሮጀክቶች ዕቅድና ግምገማ · ንብረትና ፋይናንስ ቅንጅት','Preparing the annual work plan; budget preparation and usage monitoring; plan performance monitoring and reporting; project planning and evaluation; property and finance coordination','Karoora hojii waggaa qopheessuu; bajata qopheessuu; gabaasa raawwii; karoora pirojektii fi madaalii.')},
];
export type DocItem = {id:string;title:LocalText;type:string;date:string;size:string;file_path?:string;fileUrl?:string;sample?:boolean;published?:boolean};
export const initialDocs:DocItem[] = [
 {id:'d0',title:text('የኢኮቴ መሠረተ ልማት ዝርጋታና አስተዳደር የ2019 በጀት ዓመት ዕቅድ','2019 ICT Infrastructure & Administration Annual Plan','Karoora ICT 2019'),type:'Plan',date:'2019-07-01',size:'10 pages'},
 {id:'d1',title:text('የኢኮቴ አጠቃቀም መመሪያ','ICT Acceptable Use Guidelines','Qajeelfama ICT'),type:'Policy',date:'2026-10-20',size:'1 page'},
 {id:'d2',title:text('የቴክኒክ ድጋፍ መጠየቂያ ቅጽ','Technical Support Request Form','Unka Deeggarsa Teknolojii'),type:'Form',date:'2026-10-15',size:'1 page'},
 {id:'d3',title:text('የዲጂታል ልማት የሩብ ዓመት ሪፖርት','Quarterly Digital Development Report','Gabaasa Misooma Dijitaalaa'),type:'Report',date:'2026-10-01',size:'1 page'},
 {id:'d4',title:text('የስኩል-ኔት ጥገና መመሪያ','School-Net Maintenance Checklist','School-Net Qajeelfama Suphaa'),type:'Guide',date:'2026-09-22',size:'1 page'},
];
export type ServiceCategory = 'training'|'egov'|'internet'|'techsupport'|'startups'|'procurement';
export type ServiceFigure = {value:string;label:LocalText;quarters?:[number,number,number,number]};
export type ServiceItem = {
  id:string;title:LocalText;category:ServiceCategory;summary:LocalText;details:LocalText;
  about?:[LocalText,LocalText];
  benefits?:LocalText[];
  audience?:LocalText[];
  steps?:[LocalText,LocalText,LocalText];
  figures?:ServiceFigure[];
  faq?:{q:LocalText;a:LocalText}[];
};
export const serviceCategories:{id:ServiceCategory|'all';label:LocalText}[] = [
  {id:'all',label:text('ሁሉም','All','Mara')},
  {id:'training',label:text('ስልጠና','Training','Leenjii')},
  {id:'egov',label:text('ኢ-መንግሥት','E-Gov','E-Gov')},
  {id:'internet',label:text('ኢንተርኔት','Internet','Intarneetii')},
  {id:'techsupport',label:text('የቴክ ድጋፍ','Tech Support','Deeggarsa Teknolojii')},
  {id:'startups',label:text('ጀማሪ ንግዶች','Startups','Biizinasii Haaraa')},
  {id:'procurement',label:text('ፈቃድና ግዢ','Licensing & Procurement','Hayyamaa & Bitannaa')},
];
const steps3 = (s1am:string,s1en:string):[LocalText,LocalText,LocalText]=>[
  text(s1am,s1en,'Galchi'),
  text('ጽ/ቤቱ ጥያቄዎን ያጣራል','The office reviews your request','Waajjirri gaaffii kee mirkaneessa'),
  text('በስልክ ያሳውቅዎታል','You will be notified by phone','Bilbilaan beeksifama'),
];
export const services:ServiceItem[] = [
  {id:'s1',category:'training',
   title:text('የአይሲቲ ክህሎት ስልጠና','ICT Skills Training','Leenjii Dandeettii ICT'),
   summary:text('ለሲቪል ሰርቪስ ሰራተኞች መሰረታዊ የኮምፒውተርና ዲጂታል ክህሎት ስልጠና።','Basic computer and digital skills training for civil servants.','Leenjii dandeettii ICT hojjettoota mootummaaf.'),
   details:text('ስልጠናው ሊብሬኦፊስ፣ ኢ-ሜይል፣ ኢ-ምዝገባ ስርዓቶችና ሳይበር ደህንነትን ያካትታል። ምዝገባ ቀጣይ ነው።','Covers LibreOffice, email, e-registration systems and cybersecurity basics. Rolling enrollment.','Leenjichi LibreOffice, imeelii, sirna e-galmaawwaa fi nageenyaa cybersecurity hamata.'),
   about:[
     text('ጽ/ቤቱ ሰራተኞች በየዕለት ስራቸው ኮምፒውተርንና ዲጂታል መሳሪያዎችን በቀላሉ እንዲጠቀሙ ዲጂታል ሊትሬሲ ስልጠና ይሰጣል። ስልጠናው ከመጀመሩ በፊት በሰራተኞች ክህሎትና ግንዛቤ ላይ ያለውን ክፍተት ለማወቅ የዳሰሳ ጥናት ይካሄዳል።','The office delivers digital literacy training so staff can easily use computers and digital tools in their daily work. Before training begins, a survey is conducted to identify skill and knowledge gaps.','Leenjii dijitaalaa kennama; dursa qorannoo dandeettii hojjettoota raawwatama.'),
     text('ስልጠናው በዓመቱ በአራት ሩብ ዓመታት ተከፋፍሎ በተግባር ላይ የተመሰረተ መልኩ ይሰጣል።','Training is delivered in four quarters per year in a practical, hands-on format.','Leenjichi afur kurmaanaa jidduu kennama.'),
   ],
   benefits:[text('የኮምፒውተር መሰረታዊ አጠቃቀም','Basic computer use','Fayyadama kompuutaraa'),text('የኢንተርኔትና ኢሜይል አጠቃቀም','Internet and email use','Intarneetii fi imeelii'),text('የዲጂታል ደህንነት ግንዛቤ','Digital security awareness','Nageenya dijitaalaa'),text('ለዲጂታል አገልግሎት አሰጣጥ ዝግጁነት','Readiness for digital service delivery','Qophii tajaajila dijitaalaa')],
   audience:[text('የሲቪል ሰርቪስ ሰራተኞች','Civil servants','Hojjettoota mootummaa'),text('የመንግስት ተቋማት','Government institutions','Dhaabbilee mootummaa'),text('የቀበሌ ጽ/ቤቶች','Kebele offices','Waajjira qeelee')],
   steps:steps3('የስልጠና ምዝገባ ቅጽ ይሙሉ','Fill out the training registration form'),
   figures:[{value:'1,024',label:text('የመንግስት ሰራተኞች ስልጠና','Government staff trained','Leenjii hojjettoota'),quarters:[250,300,224,250]},{value:'1',label:text('የዳሰሳ ጥናት ዙር','Survey round','Qorannoo')}],
   faq:[{q:text('ስልጠናው ክፍያ አለው?','Is training free?','Mindaaf kaffalama?'),a:text('ዝርዝሩን ለማወቅ ጽ/ቤቱን ያነጋግሩ።','Contact the office for details.','Waajjirichaan quunnamaa.')},{q:text('ማን መመዝገብ ይችላል?','Who can register?','Eenyu galmaawa?'),a:text('የሲቪል ሰርቪስ ሰራተኞችና የመንግስት ተቋማት።','Civil servants and government institutions.','Hojjettoota mootummaa fi dhaabbilee.')}],
  },
  {id:'s2',category:'training',
   title:text('የዲጂታል ክፍል የመምህራን ስልጠና','Digital Classroom Teacher Training','Leenjii Barsiisota Kutaa Dijitaalaa'),
   summary:text('መምህራን ቴክኖሎጂን ትምህርት ቤት ውስጥ እንዴት መጠቀም እንደሚችሉ ያስተምራቸዋል።','Equips teachers to integrate technology into classroom instruction.','Barsiisota teknolojii kutaa barnootaatti akka fayyadaman leenjisa.'),
   details:text('ስማርት ቦርድ አጠቃቀም፣ የዲጂታል ትምህርት ቁሳቁስ ዝግጅት እና የስኩል-ኔት ውቅር ያካትታል።','Covers smart board use, digital lesson preparation and School-Net configuration.','Smart board, qophii barumsa dijitaalaa fi School-Net hamata.'),
   about:[
     text('መምህራን ኮምፒውተርና ዲጂታል መሳሪያዎችን በማስተማር ሂደት ውስጥ በብቃት እንዲጠቀሙ ተግባራዊ ስልጠና ይሰጣል።','Teachers receive hands-on training to effectively use computers and digital tools in the teaching process.','Barsiisotaaf leenjii hojii-qabeessa kennama.'),
     text('ጽ/ቤቱ በዞኑ ላሉ ሁለተኛ ደረጃ ትምህርት ቤቶች የኢኮቴ ቴክኒክ ድጋፍም ያደርጋል።','The office also provides ICT technical support to secondary schools in the zone.','Mana barumsaa sadarkaa 2ffaaf deeggarsa ICT kenname.'),
   ],
   benefits:[text('ዲጂታል ክፍል አጠቃቀም','Digital classroom use','Kutaa dijitaalaa fayyadamuu'),text('የትምህርት ይዘት ዝግጅትና አቀራረብ','Lesson content preparation and delivery','Qophii barumsa'),text('የኮምፒውተር ላብ እንክብካቤ','Computer lab maintenance','Suphaa lab kompuutaraa'),text('የተማሪዎች የዲጂታል ክህሎት ማሳደግ','Improving students digital skills','Dandeettii dijitaalaa barattoota')],
   audience:[text('መምህራን','Teachers','Barsiisota'),text('የትምህርት ቤት ርዕሳነ መምህራን','School principals','Miidhagaa mana barumsaa'),text('የትምህርት ጽ/ቤቶች','Education offices','Waajjira barnoota')],
   steps:steps3('የአገልግሎት ጥያቄ ቅጽ ይሙሉ','Fill out the service request form'),
   figures:[{value:'12',label:text('ሁለተኛ ደረጃ ት/ቤቶች የኢኮቴ ቴክኒክ ድጋፍ','Secondary schools with ICT support','Mana barumsaa sadarkaa 2ffaa')}],
  },
  {id:'s3',category:'egov',
   title:text('የኢ-መንግሥት አገልግሎት ድጋፍ','E-Government Service Support','Deeggarsa Tajaajila E-Government'),
   summary:text('ፓስፖርት፣ ቢዝነስ ፈቃድ፣ TIN፣ ሌሎች ፌዴራላዊ ኢ-አገልግሎቶችን ለዜጎች ማስፈጸም።','Assists citizens with passport, business licence, TIN and federal e-service applications.','Ragaa darbii, hayyama biizinasii, TIN fi tajaajila e-government federaalaa gargaaruu.'),
   details:text('ሰዉ ሞባይልም ሆነ ኮምፒውተር ሳይኖረው ወደ ጽ/ቤቱ መምጣት ብቻ ያስፈልጋቸዋል። ያለ ክፍያ።','Citizens can walk in without a device; no fee charged.','Lammileen meeshaa malee galan; gatii hin baafamu.'),
   about:[
     text('ዜጎች ወደ ሩቅ ቢሮ ሳይሄዱ ዲጂታል አገልግሎቶችን በአቅራቢያቸው እንዲያገኙ ጽ/ቤቱ ያግዛል።','The office helps citizens access digital services near them without traveling to distant offices.','Waajjirri lammiileen tajaajila dijitaalaa naannoo argatan ni gargaara.'),
     text('አገልግሎት ሰጪ ተቋማት በወረዳኔት እና በዙም አገልግሎት እርስ በርስ ሲገናኙ የአበልና የነዳጅ ወጪ ይቀንሳል።','When service-providing institutions connect via Woreda-Net and Zoom, travel and fuel costs are reduced.','Dhaabbileen Woreda-Net fi Zoom fayyadamuun baasii godaansaa hir\'isu.'),
   ],
   benefits:[text('በአቅራቢያ አገልግሎት ማግኘት','Access services nearby','Tajaajila naannoo argachuu'),text('ጊዜና ወጪ መቆጠብ','Save time and money','Yeroo fi baasii qusachuu'),text('የመስመር ላይ ማመልከቻ ድጋፍ','Online application support','Deeggarsa iyyannoo'),text('ግልጽና ፈጣን አሰራር','Transparent and fast process','Sirna ifaa fi saffisaa')],
   audience:[text('ዜጎች','Citizens','Lammiilee'),text('ነጋዴዎች','Traders','Daldaltota'),text('ወጣቶች','Youth','Dargaggoo')],
   steps:steps3('የአገልግሎት ጥያቄ ቅጽ ይሙሉ','Fill out the service request form'),
   figures:[{value:'4',label:text('ተቋማት በወረዳኔት ተጠቃሚ','Institutions on Woreda-Net','Dhaabbilee Woreda-Net')},{value:'7',label:text('ተቋማት የዙም አገልግሎት','Institutions with Zoom','Dhaabbilee Zoom fayyadaman'),quarters:[1,3,2,1]},{value:'1.9M',label:text('ብር የሀብት ቁጠባ','Birr resources saved','Birr qusatame')},{value:'6',label:text('ተቋማት LAN ዝርጋታ','LAN installation institutions','Dhaabbilee LAN')}],
   faq:[{q:text('ምን ዓይነት አገልግሎቶች ይደገፋሉ?','What services are supported?','Tajaajila maal?'),a:text('ፓስፖርት፣ ቢዝነስ ፈቃድ፣ TIN እና ሌሎች።','Passport, business licence, TIN and others.','Paaspoortii, hayyama biizinasii, TIN fi kanneen biroo.')},{q:text('ስንት ጊዜ ይወስዳል?','How long does it take?','Yeroo meeqa fudhata?'),a:text('በአገልግሎቱ ዓይነት ይወሰናል፤ ጽ/ቤቱን ይጠይቁ።','Depends on the service type; contact the office.','Gosa tajaajilaarratti hundaa\'a; waajjiricha qunnamaa.')}],
  },
  {id:'s4',category:'egov',
   title:text('የፋይዳ ዲጂታል መታወቂያ ምዝገባ','Fayda Digital ID Registration','Galmaawwaa ID Dijitaalaa Fayda'),
   summary:text('ብሔራዊ ባዮሜትሪክ ዲጂታል መታወቂያ (Fayda) ምዝገባ ድጋፍ።','Biometric national digital ID (Fayda) registration support.','Deeggarsa galmaawwaa ID dijitaalaa baayometrikii (Fayda).'),
   details:text("ጣቶች አሻራ፣ ፎቶ፣ የዓይን ስካን ምዝገባ ያካትታል። ምዝገባ ያለ ክፍያ ነው። ከ15 ዓመት በላይ ሁሉ ይሳተፋሉ።",'Fingerprint, photo and iris scan. Free for all residents 15+.',"Farsoo, suuraa fi scan ija hamata. Lammiileen 15+ bilisaan galmaa'u."),
   about:[
     text('ፋይዳ ዜጎች ብዙ አገልግሎቶችን በአንድ መታወቂያ እንዲያገኙ የሚያስችል ብሔራዊ ዲጂታል መታወቂያ ነው።','Fayda is a national digital ID that allows citizens to access many services with a single identity.','Fayda ID tokko fayyadamuun tajaajila hedduuf seenan.'),
     text('ጽ/ቤቱ ለመመዝገብ የሚያስፈልገውን መረጃ በማብራራትና በማገዝ ድጋፍ ይሰጣል።','The office explains the requirements and assists citizens through the registration process.','Waajjirri odeeffannoo ibsuun galmeessuuf deeggarsa godha.'),
   ],
   benefits:[text('የምዝገባ ሂደት ማብራሪያ','Registration process guidance','Ibsa galmeessuu'),text('የምዝገባ ቀጠሮ ድጋፍ','Registration appointment support','Deeggarsa yeroo'),text('ከዲጂታል አገልግሎቶች ጋር ማገናኘት','Linking to digital services','Tajaajila dijitaalaa walitti hidhuun'),text('ለጥያቄዎች ምላሽ','Answering questions','Deebii gaaffii')],
   audience:[text('ዜጎች','Citizens','Lammiilee'),text('ወጣቶች','Youth','Dargaggoo'),text('ሴቶችና አረጋውያን','Women and elderly','Dubartoota fi jaarsolii')],
   steps:steps3('ወደ ጽ/ቤቱ ወይም ወደ ምዝገባ ቦታ ይምጡ','Come to the office or registration site'),
   faq:[{q:text('ምን ይዤ መምጣት አለብኝ?','What do I bring?','Maal fidaa?'),a:text('ዝርዝር መስፈርቱን ጽ/ቤቱን በስልክ ያረጋግጡ።','Confirm specific requirements by calling the office.','Gaaffii gulaala waajjirichaan bilbilaan mirkaneessaa.')}],
  },
  {id:'s5',category:'internet',
   title:text('የማኅበረሰብ ኢንተርኔት ማዕከላት','Community Internet Centers','Giddugala Intarneetii Hawaasaa'),
   summary:text('ርካሽ ኮምፒውተር፣ ዋይ-ፋይ፣ ማተሚያና ስካን አገልግሎት ለተማሪዎችና ለገበሬዎች።','Affordable computer, Wi-Fi, printing and scanning for students and farmers.','Kompuutaraa fi Wi-Fi gatii xiqqaan barattootaa fi qonnaan bultoota gargaaru.'),
   details:text("15 የጎጠ ማዕከላት በቀበሌዎች ውስጥ ይሰራሉ። ሰዓት 2:30 – 10:30 ያገለግላሉ።",'15 rural centers operate across kebeles; open 2:30–10:30 ET.',"Giddugaleewwan baadiyyaa 15 kebele keessatti hojjetu; sa'a 2:30–10:30."),
   about:[
     text('የማኅበረሰብ መረጃ ማዕከላት ኢንተርኔትና ዲጂታል መሳሪያዎችን በአቅራቢያ ያቀርባሉ።','Community information centers bring internet and digital tools closer to communities.','Giddugala odeeffannoo hawaasaa intarneeta fi meeshaalee dijitaalaa qillee fiduu.'),
     text('ማዕከላቱ ለወጣቶች የስራ ዕድልም ይፈጥራሉ።','The centers also create employment opportunities for youth.','Giddugaleewwan hojii carraa dargaggootiif uumuu.'),
   ],
   benefits:[text('ርካሽ ኮምፒውተርና ዋይ-ፋይ','Affordable computer and Wi-Fi','Kompuutaraa fi Wi-Fi gatii xiqqaa'),text('ማተምና ስካን','Printing and scanning','Maxxansuu fi scan'),text('ለተማሪዎች የመማሪያ ቦታ','Study space for students','Bakka barachuu'),text('ለገበሬዎች የመረጃ ተደራሽነት','Information access for farmers','Qonnaan bultootaaf odeeffannoo')],
   audience:[text('ተማሪዎች','Students','Barattoota'),text('ገበሬዎች','Farmers','Qonnaan bultota'),text('ወጣቶች','Youth','Dargaggoo'),text('ነጋዴዎች','Traders','Daldaltota')],
   steps:steps3('ወደ ቅርብ ማዕከሉ ይምጡ','Visit the nearest center'),
   figures:[{value:'1',label:text('አዲስ ማዕከል','New center','Giddugala haaraa')},{value:'2',label:text('ደረጃ ማሻሻያ','Upgraded centers','Fooyyeffamame')},{value:'15',label:text('ወጣቶች የስራ ዕድል','Youth job opportunities','Carraa hojii dargaggoo'),quarters:[8,7,0,0]},{value:'2',label:text('የስልጠና ማዕከላት','Training centers established','Giddugala leenjii')}],
   faq:[{q:text('ማዕከሉ የት ነው?','Where is the center?','Giddugalli eessa jira?'),a:text('ቦታውን ለማወቅ ጽ/ቤቱን ያነጋግሩ።','Contact the office to find the location.','Bakka argachuuf waajjirichaan quunnamaa.')}],
  },
  {id:'s6',category:'techsupport',
   title:text('ለቀበሌ ጽ/ቤቶች የቴክኖሎጂ ድጋፍ','Kebele & Sector Tech Support','Deeggarsa Teknolojii Waajjira Qeelee'),
   summary:text('የኮምፒውተር ጥገና፣ ኔትወርኪንግ፣ ሶፍትዌርና ዳታ ምትኬ ለቀበሌና ዘርፍ ጽ/ቤቶች።','Computer repair, networking, software and data backup for kebele and sector offices.','Suphaa kompuutaraa, networking, software fi backup deetaa waajjiraaf.'),
   details:text("ምዝገባ-ያላደረጉ ጥያቄዎች ቀጥተኛ ወደ ቅርንጫፍ ቢሮ ይቀርባሉ። SLA: 48 ሰዓት ምላሽ።",'Walk-in requests accepted; 48-hour response SLA.',"Gaafii kallattiin fudhatama; deebii sa'aatii 48 keessatti."),
   about:[
     text('የተበላሹ የኢኮቴ መሳሪያዎች ተሰብስበው ይጠገናሉ፣ ይታደሳሉ፣ ለአገልግሎት ዝግጁ ይደረጋሉ።','Faulty ICT equipment is collected, repaired, refurbished, and made service-ready.','Meeshaalee ICT badde walitti sassabamuun suphamu, haaromsamu, tajaajila qophaawa.'),
     text('ይህም አዳዲስ መሳሪያዎችን ለመግዛት የሚወጣውን ወጪ ይቀንሳል።','This reduces the cost of purchasing new equipment.','Kunis baasii meeshaa haaraa bitachuuf barbaachisu hir\'isa.'),
   ],
   benefits:[text('ሶፍትዌርና ሃርድዌር ጥገና','Software and hardware repair','Suphaa software fi hardware'),text('የኔትወርክ ጥገናና ማሻሻያ','Network repair and upgrade','Suphaa fi fooyya\'iinsa network'),text('መሳሪያ እድሳት','Equipment refurbishment','Haaromsuu meeshaa'),text('የመረጃ ምትኬ','Data backup','Backup deetaa')],
   audience:[text('ቀበሌ ጽ/ቤቶች','Kebele offices','Waajjira qeelee'),text('ዘርፍ ጽ/ቤቶች','Sector offices','Waajjira damee'),text('ትምህርት ቤቶች','Schools','Mana barumsaa')],
   steps:steps3('የአገልግሎት ጥያቄ ቅጽ ይሙሉ','Fill out the service request form'),
   figures:[{value:'850',label:text('የሶፍትዌር ጥገና','Software repairs','Suphaa software'),quarters:[170,255,255,170]},{value:'522',label:text('የሃርድዌር ጥገና','Hardware repairs','Suphaa hardware'),quarters:[104,156,156,106]},{value:'272',label:text('መሳሪያ ለእድሳት','Devices collected for refurbish','Meeshaa haaromsaaf')},{value:'125',label:text('አድሶ ማዘጋጀት','Devices refurbished','Haaromsame')},{value:'1.8M',label:text('ብር ማዳን','Birr saved','Birr qusatame')},{value:'19',label:text('የኔትወርክ ጥገና','Network repairs','Suphaa network')},{value:'18',label:text('ቴክኒካል ማሻሻያ','Technical upgrades','Fooyya\'iinsa teknikaa')}],
   faq:[{q:text('እንዴት ጥያቄ አቀርባለሁ?','How do I request?','Akkam gaafadha?'),a:text('በ«የአገልግሎት ጥያቄ» ገጽ ላይ ቅጹን ይሙሉ።','Fill the form on the Service Request page.','Foorma fuula gaaffii tajaajilaarratti guutaa.')},{q:text('ጥያቄዬን እንዴት እከታተላለሁ?','How do I track my request?','Gaaffii koo akkam hordofa?'),a:text('በመነሻ ገጽ «ጥያቄ ሁኔታ ክትትል» በማጣቀሻ ቁጥር ይፈልጉ።','Use the Status Tracker on the home page with your reference number.','Lakkoofsa gaaffii fayyadamuun Home irraa hordofi.')}],
  },
  {id:'s7',category:'startups',
   title:text('የጀማሪ ንግድና ፈጠራ ምክር','Startup & Innovation Advisory','Gorsaa Biizinasii Jalqabaa & Kalaqa'),
   summary:text('የቢዝነስ ሞዴል ምክር፣ ዲጂታል ፈጠራ ድጋፍ፣ ወደ ክልላዊ ኢንኩቤተር ማስተዋወቅ።','Business model coaching, digital innovation support and regional incubator referral.','Gorsa mudeli biizinasii, deeggarsa kalaqa dijitaalaa fi dhaabbii incubator naannoo.'),
   details:text("ምዝገባ ቀጣይ ነው። በወር አንድ ቀን ቡድናዊ ምክር ያለ ክፍያ ይሰጣል።",'Rolling enrollment. Free monthly group sessions available.',"Galmaawwuun yeroo kamiyyuu; marii garee ji'attii bilisaan kenname."),
   about:[
     text('ጽ/ቤቱ በቴክኖሎጂ ዘርፍ ለሚደራጁ ወጣቶችና ኢንተርፕራይዞች ምክር፣ የገበያ ትስስርና የክህሎት ስልጠና ይሰጣል።','The office provides coaching, market linkage and skills training for youth and enterprises in the technology sector.','Waajjirri gorsa, hidhata gabaa fi leenjii dargaggoo fi dhaabbilee IT.',),
     text('የወጣቶች ኢኖቬሽን ላብ ሃሳብን ወደ ምርት ለመቀየር ይረዳል።','The Youth Innovation Lab helps transform ideas into products.','Youth Innovation Lab yaada gara oomishaa jijjiiru ni gargaara.'),
   ],
   benefits:[text('የቢዝነስ ሞዴል ምክር','Business model coaching','Gorsa mudeli biizinasii'),text('የገበያ ትስስር','Market linkage','Hidhata gabaa'),text('ክህሎትና ግንዛቤ ስልጠና','Skills and awareness training','Leenjii dandeettii'),text('ኢንኩቤሽን ማስተዋወቅ','Incubation referral','Dhaabbii incubation')],
   audience:[text('ወጣቶች','Youth','Dargaggoo'),text('ጀማሪ ኢንተርፕራይዞች','Startup enterprises','Dhaabbilee jalqabaa'),text('የፈጠራ ባለሙያዎች','Innovators','Calqabsitoota')],
   steps:steps3('ጽ/ቤቱን ያነጋግሩ ወይም ቅጽ ይሙሉ','Contact the office or fill the form'),
   figures:[{value:'3',label:text('አዲስ ኢንተርፕራይዞች','New enterprises','Dhaabbilee haaraa')},{value:'2',label:text('የገበያ ትስስር','Market linkages','Hidhata gabaa')},{value:'0.14M',label:text('ብር ሀብት ማፍራት','Birr resources mobilised','Birr argame')},{value:'2',label:text('የኦዲት ስራ','Audit work','Hojii audit')},{value:'1',label:text('የስልጠና ዙር','Training round','Marsaa leenjii')}],
   faq:[{q:text('ሃሳብ ብቻ ይዤ መምጣት እችላለሁ?','Can I come with just an idea?','Yaada qofa fiduu danda\'aa?'),a:text('አዎ፤ በወጣቶች ኢኖቬሽን ላብ ምክር ያገኛሉ።','Yes; you will receive guidance at the Youth Innovation Lab.','Eeyyee; Youth Innovation Lab irratti gorsa argatta.')}],
  },
  {id:'s8',category:'procurement' as 'procurement',
   title:text('የኢኮቴ ድርጅቶች ፈቃድና የብቃት ማረጋገጫ','ICT Business Licensing & Competency Certification','Hayyamaa & Mirkaneessaa Dhaabbilee ICT'),
   summary:text('በኢኮቴ ዘርፍ ለተሰማሩ ድርጅቶች አዲስ ፈቃድ መስጠት፣ የብቃት ማረጋገጫና ነባር ፈቃድ እድሳት፣ እንዲሁም ቁጥጥርና ድጋፍ።','Issuing new licences, competency certification and renewal for ICT businesses, plus supervision and support.','Hayyama haaraa, mirkaneessaa dandeettii fi haaromsuu dhaabbilee ICT.'),
   details:text('አዲስ ፈቃድ፣ የብቃት ማረጋገጫ፣ ነባር ፈቃድ እድሳት እና ቁጥጥርና ድጋፍ ያካትታል።','Covers new licensing, competency certification, licence renewal, supervision and support.','Hayyama haaraa, mirkaneessaa, haaromsuu fi hordoffii ni hamata.'),
   about:[
     text('ጽ/ቤቱ በኢኮቴ ዘርፍ ለሚሰሩ ድርጅቶች የፈቃድና የብቃት ማረጋገጫ አገልግሎት ይሰጣል። ድርጅቶች በተፈቀደ ደረጃና በአግባቡ እንዲሰሩ ቁጥጥርና ድጋፍ ያደርጋል።','The office provides licensing and competency certification for ICT businesses and supervises them to operate at approved standards.','Waajjirri hayyamaa fi mirkaneessaa dandeettii dhaabbilee ICT kennuun hordoffii godha.'),
     text('ይህም ለተጠቃሚዎች ጥራት ያለው አገልግሎት እንዲያገኙ እና ዘርፉ ሕጋዊና ተወዳዳሪ እንዲሆን ይረዳል።','This helps users access quality services and keeps the sector legal and competitive.','Kunis tajaajila qulqullina qabsiisuu fi damee ICT dorgomsiisuu gargaara.'),
   ],
   benefits:[text('አዲስ ፈቃድ ማግኘት','Obtain new licence','Hayyama haaraa argachuu'),text('የብቃት ማረጋገጫ ማግኘት','Obtain competency certificate','Mirkaneessaa dandeettii argachuu'),text('ነባር ፈቃድ ማደስ','Renew existing licence','Hayyama dullachuu haaromsuu'),text('የቁጥጥርና ድጋፍ አገልግሎት','Supervision and support','Hordoffii fi deeggarsa')],
   audience:[text('በኢኮቴ ዘርፍ የተሰማሩ ድርጅቶች','ICT sector businesses','Dhaabbilee damee ICT'),text('አዲስ ወደ ዘርፉ መግባት የሚፈልጉ ነጋዴዎች','Traders wishing to enter the ICT sector','Daldaltota damee ICT seenuu barbaadan'),text('የጥገናና የሽያጭ ድርጅቶች','Repair and sales businesses','Dhaabbilee suphaa fi gurgurtaa')],
   steps:[text('የአገልግሎት ጥያቄ ቅጽ ይሙሉ ወይም ጽ/ቤቱን ያነጋግሩ','Fill out the service request form or contact the office','Foorma guutaa ykn waajjirichaan quunnamaa'),text('ጽ/ቤቱ ጥያቄዎንና የሚያስፈልጉ መስፈርቶችን ያጣራል','The office reviews your request and required criteria','Waajjirri gaaffii kee fi ulaagaalee mirkaneessa'),text('ውጤቱን በስልክ ያሳውቅዎታል','You will be notified of the result by phone','Bilbilaan bu\'aa siif beeksifama')],
   figures:[{value:'5',label:text('አዲስ ፈቃድ','New licences','Hayyama haaraa'),quarters:[0,2,2,1] as [number,number,number,number]},{value:'50',label:text('የብቃት ማረጋገጫ','Competency certificates','Mirkaneessaa dandeettii'),quarters:[15,10,15,10] as [number,number,number,number]},{value:'122',label:text('የብቃት ማረጋገጫና ነባር ፈቃድ እድሳት','Cert & licence renewals','Haaromsuu'),quarters:[30,31,31,30] as [number,number,number,number]},{value:'161',label:text('ድርጅቶች ቁጥጥርና ድጋፍ','Businesses supervised','Dhaabbilee hordofame'),quarters:[40,41,40,40] as [number,number,number,number]}],
   faq:[{q:text('ምን ምን ሰነዶች ያስፈልጋሉ?','What documents are required?','Sanadoota barbaachisoo maal?'),a:text('ዝርዝር መስፈርቱን ለማወቅ ጽ/ቤቱን በስልክ ያነጋግሩ።','Contact the office by phone for specific requirements.','Ulaagaalee gulaala argachuuf bilbilaan waajjiricha quunnamaa.')},{q:text('ፈቃድ ማደስ ያለብኝ መቼ ነው?','When must I renew my licence?','Hayyama yoom haaromsuu qaba?'),a:text('የፈቃድዎን የማብቂያ ጊዜ ይመልከቱ፤ ለዝርዝር ጽ/ቤቱን ይጠይቁ።','Check your licence expiry date; contact the office for details.','Guyyaa xumura hayyama ilaali; waajjiricha gaafadhu.')}],
  },
  {id:'s9',category:'procurement' as 'procurement',
   title:text('የኢኮቴ መሳሪያዎች ስፔስፊኬሽንና የጨረታ ግምገማ','ICT Equipment Specification & Tender Evaluation','Specification Meeshaalee ICT fi Madaalii Hirmaannaatiin'),
   summary:text('ለተቋማት የኢኮቴ መሳሪያዎች ስፔስፊኬሽን ማዘጋጀት፣ የጨረታ ሰነድ ግምገማና የቴክኒክ ግምገማ፣ እንዲሁም የኔትወርክ ዲዛይን ድጋፍ።','Preparing ICT equipment specifications for institutions, reviewing tender documents and conducting technical evaluations, plus network design support.','Specification meeshaalee ICT qopheessuu, madaalii dookumantii hirmaannaa fi deeggarsa dizaayinii network.'),
   details:text('ስፔስፊኬሽን ሰነዶች፣ የጨረታ ግምገማ፣ የቴክኒክ ግምገማ እና የኔትወርክ ዲዛይን ያካትታል።','Covers specifications documents, tender review, technical evaluation and network design.','Sanadoota specification, madaalii hirmaannaa, madaalii teknikaa fi dizaayinii network ni hamata.'),
   about:[
     text('ተቋማት ኮምፒውተርና ሌሎች የኢኮቴ መሳሪያዎችን ሲገዙ ትክክለኛ ቴክኒካል ዝርዝር (ስፔስፊኬሽን) ጽ/ቤቱ ያዘጋጃል። ተጫራቾች የሚያቀርቡትን መሳሪያ ከዝርዝሩ ጋር ያመሳስላል።','When institutions procure computers and other ICT equipment, the office prepares the correct technical specification and verifies that tendered items match.','Dhaabbileen kompuutaraa fi meeshaalee ICT bitachuuf specification waajjirri qopheessa.'),
     text('በዚህ አሰራር የመንግስት ሀብት ከብክነት ይድናል፤ ተቋማትም ጥራት ያለው መሳሪያ ይገዛሉ።','This prevents waste of public resources and ensures institutions purchase quality equipment.','Kunis qabeenyaa mootummaa badii oolchuu fi dhaabbileen meeshaa qulqullina qabu akka bitatan ni mirkaneessa.'),
   ],
   benefits:[text('ትክክለኛ የመሳሪያ ስፔስፊኬሽን ሰነድ','Accurate equipment specification document','Sanadaa specification sirrii'),text('የጨረታ ሰነድ ግምገማ','Tender document review','Madaalii dookumantii hirmaannaa'),text('የአሸናፊ ተጫራች የቴክኒክ ግምገማ','Winner bidder technical evaluation','Madaalii teknikaa mo\'ataa'),text('የኔትወርክ መሰረተ ልማትና ዲዛይን ሰነድ','Network infrastructure and design document','Sanadaa dizaayinii network')],
   audience:[text('የመንግስት ተቋማት','Government institutions','Dhaabbilee mootummaa'),text('ቀበሌና ዘርፍ ጽ/ቤቶች','Kebele and sector offices','Waajjira qeelee fi damee'),text('ትምህርት ቤቶች','Schools','Mana barumsaa'),text('የግዢ ኮሚቴዎች','Procurement committees','Koomiitee bitannaa')],
   steps:[text('የአገልግሎት ጥያቄ ቅጽ ይሙሉ (ምን መሳሪያ እንደሚፈልጉ ይግለጹ)','Fill the service request form (describe what equipment you need)','Foorma gaaffii guutaa — meeshaa barbaaddu ibsi'),text('ጽ/ቤቱ ስፔስፊኬሽኑን ያዘጋጃል ወይም ግምገማውን ያደርጋል','The office prepares the specification or conducts the evaluation','Waajjirri specification qopheessa ykn madaalii godha'),text('ውጤቱን ያሳውቅዎታል','You will be notified of the result','Bu\'aa siif beeksifama')],
   figures:[{value:'88',label:text('ስፔስፊኬሽን ሰነዶች ማዘጋጀት','Specifications prepared','Specification qophaame'),quarters:[52,36,0,0] as [number,number,number,number]},{value:'94',label:text('ስፔስፊኬሽን ሰነዶች ማሰራጨት','Specifications distributed','Specification raabsame'),quarters:[30,25,24,15] as [number,number,number,number]},{value:'171',label:text('የጨረታ ሰነድ ግምገማ','Tender documents reviewed','Dookumantii hirmaannaa madaalame'),quarters:[71,40,30,30] as [number,number,number,number]},{value:'164',label:text('የቴክኒክ ግምገማ','Technical evaluations','Madaalii teknikaa'),quarters:[64,40,30,30] as [number,number,number,number]},{value:'675,000',label:text('ብር የሀብት ማዳን','Birr resources saved','Birr qusatame'),quarters:[263415,164635,123475,123475] as [number,number,number,number]},{value:'6',label:text('የኔትወርክ ዲዛይን ሰነድ','Network design documents','Sanadaa dizaayinii network')}],
   faq:[{q:text('ስፔስፊኬሽን ለማግኘት ምን ማቅረብ አለብኝ?','What do I need for a specification?','Specification argachuuf maal dhiheessuu?'),a:text('የሚፈልጉትን መሳሪያ አይነትና ብዛት በአገልግሎት ጥያቄ ቅጹ ይግለጹ።','Describe the type and quantity of equipment needed in the service request form.','Gosa fi baay\'ina meeshaa barbaaddu foorma gaaffii irratti ibsi.')},{q:text('ግምገማው ለማን ይሰጣል?','Who is the evaluation for?','Madaaliin eenyuuf?'),a:text('ለመንግስት ተቋማት።','For government institutions.','Dhaabbilee mootummaaf.')}],
  },
];
export function filterServices(items:ServiceItem[],query:string,category:string,language:Language){return items.filter(s=>(category==='all'||s.category===category)&&(s.title[language]+' '+s.summary[language]).toLowerCase().includes(query.toLowerCase()));}

export const plan2019 = {
 title: text('የኢኮቴ መሠረተ ልማት ዝርጋታና አስተዳደር የ2019 በጀት ዓመት ዕቅድ','2019 ICT Infrastructure & Administration Annual Plan','Karoora ICT 2019'),
 intro: text(
  'ይህ ሰነድ በአቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት ለ2019 በጀት ዓመት የተዘጋጀ የኢኮቴ መሠረተ ልማት ዝርጋታና አስተዳደር ዕቅድ ሲሆን ዋና ዋና ዒላማዎቹን፣ ሀብት ምደባዎቹንና የተጠናቀቁ ስራዎቹን ያካትታል።',
  'This document presents the 2019 fiscal year ICT infrastructure and administration plan of the Wera Woreda Innovation & Technology Office, covering key targets, resource allocations and completed activities.',
  "Sanadni kun karoora ICT waajjira Wera Woreda 2019 kan hojii bu'uura fi bulchiinsa ICT ibsa."
 ),
 targets: [
  {icon:'graduation-cap',stat:text('1,024','1,024','1,024'),title:text('የዲጂታል ሊትሬሲ ስልጠና','Digital Literacy Training','Leenjii Dijitaalaa'),body:text('1,024 የሲቪል ሰርቪስ ሰራተኞች የዲጂታል ሊትሬሲ ስልጠና ያገኛሉ።','1,024 civil servants to receive digital literacy training.','Hojjettoota mootummaa 1,024 leenjii dijitaalaa argatu.')},
  {icon:'wrench',stat:text('850 + 522','850 + 522','850 + 522'),title:text('የኢኮቴ መሳሪያዎች ጥገና','ICT Equipment Maintenance','Suphaa Meeshaalee ICT'),body:text('850 ሶፍትዌርና 522 ሃርድዌር ጥገናዎች — ብር 1.8 ሚሊዮን ቁጠባ።','850 software & 522 hardware maintenances — saving 1.8 million Birr.',"Suphaa software 850 fi hardware 522 — Birr miliyoona 1.8 ol baasii hir'isu.")},
  {icon:'network',stat:text('6 + 4','6 + 4','6 + 4'),title:text('የኔትወርክ እና ወረዳኔት ዝርጋታ','LAN & Wereda-Net Expansion','LAN & Wereda-Net'),body:text('LAN ለ6 ተቋማት ዝርጋታ፤ ወረዳ-ኔት ለ4 ተቋማት ማስፋፊያ።','LAN installed for 6 institutions; Wereda-Net expanded to 4 institutions.',"LAN dhaabbilee 6 fi Wereda-Net dhaabbilee 4 babal'ifame.")},
  {icon:'building',stat:text('1','1','1'),title:text('የማህበረሰብ መረጃ ማዕከል','Community Information Center','Giddugala Odeeffannoo'),body:text('አዲስ የማህበረሰብ መረጃ ማዕከል ማቋቋምና ለወጣቶች የስራ እድል መፍጠር።','Establish a new Community Information Center and create youth employment opportunities.','Giddugala odeeffannoo haaraa fi carraa hojii dargaggoota uumuu.')},
  {icon:'badge-check',stat:text('50 + 122','50 + 122','50 + 122'),title:text('የብቃት ማረጋገጫና ቴክኒካል ግምገማ','ICT Business Competency Certification','Ragaa Dandeettii ICT'),body:text('50 አዲስ የኢኮቴ ቢዝነስ ብቃት ምስክር ወረቀቶች፤ 122 ታደሱ። ቴክኒካልና ፋይናንሺያል ግምገማ ተካሂዷል።','50 new ICT business competency certificates issued; 122 renewed. Technical and financial evaluations conducted.','Ragaa dandeettii ICT haaraa 50 kenname; 122 haaromfame. Madaalii Teknikaa fi Faayinaansii raawwatame.')},
 ],
};
export function filterNews(items:NewsItem[], query:string, category:string, language:Language) {return items.filter(n=>(category==='all'||n.category===category)&&(n.title[language]+' '+n.body[language]).toLowerCase().includes(query.toLowerCase()));}
export function pageHead(title:string, description:string) {return {meta:[{title:`${title} | Atoti Ulo Woreda Innovation & Technology Office`},{name:'description',content:description},{property:'og:title',content:`${title} | Atoti Ulo Woreda Innovation & Technology Office`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}

// Editorial updates retain attribution, category, and original publication status.
export function updateNewsItem(previous: NewsItem | undefined, changes: Omit<NewsItem, "category" | "views">, category: NewsItem["category"]): NewsItem {
 return {...previous, ...changes, category: previous?.category ?? category, views: previous?.views ?? 0};
}
