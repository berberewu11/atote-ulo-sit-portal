import { useSite } from './site-shell';
import { text } from '@/lib/site-data';

interface ShareButtonsProps {
  title: string;
  url?: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const { t } = useSite();
  const pageUrl = encodeURIComponent(url ?? (typeof window !== 'undefined' ? window.location.href : ''));
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="share-buttons" aria-label={t(text('አጋርዕ', 'Share', 'Share'))}>
      <a
        className="share-btn share-btn-fb"
        href={`https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Share on Facebook"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.27h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07"/>
        </svg>
        Facebook
      </a>
      <a
        className="share-btn share-btn-tg"
        href={`https://t.me/share/url?url=${pageUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Share on Telegram"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.94 8.19-1.97 9.3c-.14.65-.52.81-1.06.5l-2.93-2.16-1.41 1.36c-.16.16-.29.29-.58.29l.21-2.97 5.4-4.88c.23-.21-.05-.33-.36-.11l-6.68 4.21-2.87-.9c-.62-.19-.64-.62.14-.92l11.19-4.31c.52-.19.98.12.92.59z"/>
        </svg>
        Telegram
      </a>
    </div>
  );
}
