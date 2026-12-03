import {createFileRoute} from '@tanstack/react-router';
import {StaffLogin} from '@/components/staff-login';
import {PageIntro} from '@/components/content';
import {useSite} from '@/components/site-shell';
import {pageHead,text} from '@/lib/site-data';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Staff Sign In','Secure email and password access for Wera office staff.'),component:Auth});
function Auth(){const {t}=useSite();return <><PageIntro title={t(text('የሰራተኞች መግቢያ','Staff sign in','Staff sign in'))} eyebrow="WERA"/><section className="site-container page-body"><StaffLogin/></section></>;}
