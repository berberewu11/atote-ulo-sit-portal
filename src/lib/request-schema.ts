import { z } from 'zod';
import { text } from './site-data';
export const serviceTypes={maintenance:text('የኮምፒውተር ጥገና','Computer Maintenance','Kompiitara Suphaa'),network:text('የኔትወርክ ብልሽት','Network / Wereda-Net / School-Net Issue','Network / Wereda-Net / School-Net Rakkoo'),software:text('የሶፍትዌር ድጋፍ','Software / Website Support','Software / Marsariitii Deeggarsa'),training:text('የስልጠና ጥያቄ','Digital Skills Training','Leenjii Dijitaalaa')};
export const requestSchema=z.object({applicant_name:z.string().trim().min(2).max(100),institution:z.string().trim().min(2).max(150),phone:z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/),service_type:z.enum(['maintenance','network','software','training']),description:z.string().trim().min(10).max(3000)});
export const contactSchema=z.object({name:z.string().trim().min(2).max(100),email:z.string().trim().email().max(255),subject:z.string().trim().min(2).max(200),message:z.string().trim().min(10).max(3000)});
export type RequestInput=z.infer<typeof requestSchema>;

export const electronicsTypes={desktop:text('ዴስክቶፕ ኮምፒውተር','Desktop Computer','Kompuutara Desk'),laptop:text('ላፕቶፕ','Laptop','Laptop'),printer:text('ፕሪንተር','Printer','Printer'),scanner:text('ስካነር','Scanner','Scanner'),photocopier:text('ፎቶኮፒ ማሽን','Photocopier','Photocopier'),networking:text('የኔትወርክ መሳሪያ','Networking Equipment','Meeshaa Networking'),other:text('ሌላ','Other','Kan Biraa')};
export const specRequestSchema=z.object({office_name:z.string().trim().min(2).max(150),requester_name:z.string().trim().min(2).max(100),phone:z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/),equipment_type:z.enum(['desktop','laptop','printer','scanner','photocopier','networking','other']),quantity:z.coerce.number().int().min(1).max(999),work_purpose:z.string().trim().min(10).max(3000),notes:z.string().trim().max(2000).default('')});
export type SpecRequestInput=z.infer<typeof specRequestSchema>;

export const feedbackCategories={general:text('አጠቃላይ','General','Waliigalaa'),service:text('አገልግሎት','Service Quality','Tajaajila'),suggestion:text('ሀሳብ','Suggestion','Yaada'),complaint:text('ቅሬታ','Complaint','Komii')};
export const feedbackSchema=z.object({name:z.string().trim().max(100).default(''),phone:z.string().trim().max(20).default(''),category:z.enum(['general','service','suggestion','complaint']).default('general'),message:z.string().trim().min(5).max(3000)});
export type FeedbackInput=z.infer<typeof feedbackSchema>;
