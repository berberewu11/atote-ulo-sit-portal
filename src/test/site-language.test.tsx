import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteProvider, useSite } from '@/components/site-shell';
import { defaultLanguage, publicLanguages, initialNews, initialDocs } from '@/lib/site-data';

function LanguageProbe() {
 const { language, setLanguage, t, news, setNews } = useSite();
 return <>
  <output data-testid="language">{language}</output>
  <output data-testid="translation">{t({am:'am-value',en:'en-value',ha:'ha-value'})}</output>
  <output data-testid="views">{news[0]?.views}</output>
  <button onClick={()=>setLanguage('en')}>Select English</button>
  <button onClick={()=>setLanguage('am')}>Select Amharic</button>
  <button onClick={()=>setNews(items=>items.map((item,i)=>i===0?{...item,views:7}:item))}>Record view</button>
 </>;
}

describe('Public bilingual language rules',()=>{
 it('offers only Amharic and English as public language choices',()=>{
  expect(publicLanguages).toEqual(['am','en']);
 });
 it('defaults to Amharic',()=>{
  expect(defaultLanguage).toBe('am');
  render(<SiteProvider content={{news:initialNews,docs:initialDocs}}><LanguageProbe/></SiteProvider>);
  expect(screen.getByTestId('language').textContent).toBe('am');
  expect(document.documentElement.lang).toBe('am');
 });
 it('switches dictionary language both ways without resetting session content',()=>{
  render(<SiteProvider content={{news:initialNews,docs:initialDocs}}><LanguageProbe/></SiteProvider>);
  fireEvent.click(screen.getByText('Record view'));
  fireEvent.click(screen.getByText('Select English'));
  expect(screen.getByTestId('translation').textContent).toBe('en-value');
  expect(document.documentElement.lang).toBe('en');
  expect(screen.getByTestId('views').textContent).toBe('7');
  fireEvent.click(screen.getByText('Select Amharic'));
  expect(screen.getByTestId('translation').textContent).toBe('am-value');
  expect(document.documentElement.lang).toBe('am');
  expect(screen.getByTestId('views').textContent).toBe('7');
 });
});