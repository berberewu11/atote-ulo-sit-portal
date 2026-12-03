import {z} from 'zod';
export const localTextSchema=z.object({am:z.string().trim().min(1).max(20000),en:z.string().trim().min(1).max(20000),ha:z.string().max(20000)});
export const newsSchema=z.object({id:z.string().min(1).max(100),title:localTextSchema,body:localTextSchema,category:z.enum(['news','event','innovation','announcement']),date:z.string().min(1).max(100),image:z.string().min(1).max(2048),source:z.string().max(300).optional(),sample:z.boolean().optional(),published:z.boolean().default(true)});
export const documentSchema=z.object({id:z.string().min(1).max(100),title:localTextSchema,type:z.enum(['Policy','Form','Report','Guide','Plan','Tender','Vacancy']),date:z.string().min(1).max(100),size:z.string().max(100),file_path:z.string().min(1).max(500),sample:z.boolean().default(false),published:z.boolean().default(true)});
export const deleteContentSchema=z.object({kind:z.enum(['news_articles','documents']),id:z.string().min(1).max(100)});
