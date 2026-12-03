import {describe,it,expect} from 'vitest';
import {newsSchema,documentSchema,deleteContentSchema} from '@/lib/editorial-schema';
const title={am:'ርዕስ',en:'Title',ha:'Title'};
describe('Permanent office editorial data',()=>{
 it('requires both Amharic and English titles',()=>{expect(newsSchema.safeParse({id:'x',title:{...title,en:''},body:title,category:'news',date:'2026',image:'/photo.jpg'}).success).toBe(false);});
 it('requires a stored document file',()=>{expect(documentSchema.safeParse({id:'x',title,type:'Guide',date:'2026',size:'1 KB',file_path:''}).success).toBe(false);});
 it('cannot target private submission tables for editorial deletion',()=>{expect(deleteContentSchema.safeParse({kind:'service_requests',id:'x'}).success).toBe(false);});
});
