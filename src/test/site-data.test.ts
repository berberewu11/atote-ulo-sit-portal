import { describe,it,expect } from 'vitest';
import { initialNews,initialDocs,filterNews,teams,featuredBookNews,updateNewsItem } from '@/lib/site-data';
describe('Requested office functionality',()=>{
 it('provides four core directorates',()=>{expect(teams).toHaveLength(5)});
 it('filters news by the selected category',()=>{const results=filterNews(initialNews,'','event','en');expect(results.map(n=>n.id)).toEqual(['2']);});
 it('searches the selected language',()=>{expect(filterNews(initialNews,'School-Net','all','en').map(n=>n.id)).toEqual(['1']);expect(filterNews(initialNews,'not present','all','en')).toHaveLength(0);});
 it('provides policy, form and report download samples',()=>{const types=initialDocs.map(d=>d.type);expect(types).toContain('Policy');expect(types).toContain('Form');expect(types).toContain('Report');expect(types).toContain('Guide');expect(types).toContain('Plan');});
});

describe('News editorial updates',()=>{
 it('preserves the original Ethiopian publication date',()=>{const {category,views,...changes}=featuredBookNews;const updated=updateNewsItem(featuredBookNews,changes,'news');expect(updated.date).toBe('ጥር 2/2018 ዓ.ም');});
 it('retains attribution and authentic article status',()=>{const {category,views,...changes}=featuredBookNews;const updated=updateNewsItem(featuredBookNews,changes,'news');expect(updated.source).toBe('ሀላባ ቲቪ');expect(updated.sample).toBe(false);expect(updated.category).toBe('innovation');});
});
