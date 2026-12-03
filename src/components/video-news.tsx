import { useEffect, useState } from 'react';
import { Play, Video, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSite } from './site-shell';
import { text } from '@/lib/site-data';
import { ShareButtons } from './share-buttons';

export type VideoItem = {
  id: string;
  created_at: string;
  title: { am: string; en: string; ha: string };
  summary: { am: string; en: string; ha: string };
  video_url: string;
  thumbnail_url?: string;
  published: boolean;
};

type EmbedInfo =
  | { type: 'youtube'; embedSrc: string; thumbSrc: string }
  | { type: 'mp4'; src: string }
  | { type: 'facebook' | 'tiktok' | 'external'; src: string; platform: string };

/** Extract YouTube ID from watch, short-url, embed, and /shorts/ forms */
function ytId(url: string): string | null {
  return (
    url.match(/youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/)?.[1] ??
    url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/)?.[1] ??
    url.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{11})/)?.[1] ??
    url.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/)?.[1] ??
    null
  );
}

export function resolveEmbed(url: string): EmbedInfo {
  const u = url.trim();
  const yt = ytId(u);
  if (yt) return {
    type: 'youtube',
    embedSrc: `https://www.youtube.com/embed/${yt}?rel=0&autoplay=1`,
    thumbSrc: `https://img.youtube.com/vi/${yt}/hqdefault.jpg`,
  };
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(u)) return { type: 'mp4', src: u };
  if (u.includes('facebook.com') || u.includes('fb.watch')) return { type: 'facebook', src: u, platform: 'Facebook' };
  if (u.includes('tiktok.com')) return { type: 'tiktok', src: u, platform: 'TikTok' };
  return { type: 'external', src: u, platform: 'Video' };
}

// ── Platform brand colours ────────────────────────────────────────────────────
const PLATFORM_STYLE: Record<string, { bg: string; badge: string }> = {
  YouTube:  { bg: 'linear-gradient(135deg,#1a0a0a 0%,#3d0000 100%)', badge: '#ff0000' },
  Facebook: { bg: 'linear-gradient(135deg,#0a1628 0%,#1877f2 100%)', badge: '#1877f2' },
  TikTok:   { bg: 'linear-gradient(135deg,#000 0%,#2d1b4e 100%)',    badge: '#69c9d0' },
  Video:    { bg: 'linear-gradient(135deg,var(--hero) 0%,oklch(.22 .10 220) 100%)', badge: 'var(--primary)' },
};

// ── Video card ────────────────────────────────────────────────────────────────
function VideoCard({ item }: { item: VideoItem }) {
  const { t } = useSite();
  const [playing, setPlaying] = useState(false);
  const embed = resolveEmbed(item.video_url);
  const title = t(item.title);
  const summary = t(item.summary);
  const date = new Date(item.created_at).toLocaleDateString();

  return (
    <article className="video-card">
      <div className="video-frame-wrap">

        {/* ── YouTube ── */}
        {embed.type === 'youtube' && (
          playing ? (
            <iframe className="video-frame" src={embed.embedSrc} title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen />
          ) : (
            <button className="video-thumb-btn" onClick={() => setPlaying(true)}
              aria-label={`${t(text('ቪዲዮ ጀምር', 'Play video', 'Play'))} — ${title}`}>
              <img
                className="video-thumb-img"
                src={item.thumbnail_url || embed.thumbSrc}
                alt={title}
                loading="lazy"
                onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
              <span className="video-thumb-overlay">
                <span className="video-play-glow"><Play size={30} /></span>
              </span>
            </button>
          )
        )}

        {/* ── MP4 ── */}
        {embed.type === 'mp4' && (
          <video className="video-frame" src={embed.src} controls preload="metadata" title={title} />
        )}

        {/* ── External: Facebook / TikTok / other ── */}
        {(embed.type === 'facebook' || embed.type === 'tiktok' || embed.type === 'external') && (() => {
          const style = PLATFORM_STYLE[embed.platform] ?? PLATFORM_STYLE['Video']!;
          const thumb = item.thumbnail_url;
          return (
            <a className="video-external-banner" href={embed.src} target="_blank" rel="noreferrer"
              aria-label={`${t(text('ቪዲዮውን ይመልከቱ', 'Watch video', 'Watch'))} — ${title}`}
              style={{ background: thumb ? `url(${thumb}) center/cover` : style.bg }}>
              {/* subtle dot-grid overlay */}
              <span className="video-banner-grid" />
              {/* platform badge */}
              <span className="video-platform-badge" style={{ background: style.badge }}>
                {embed.platform}
              </span>
              {/* play button */}
              <span className="video-banner-play">
                <span className="video-play-glow"><Play size={30} /></span>
              </span>
              {/* CTA */}
              <span className="video-banner-cta">
                {t(text('ቪዲዮውን ይመልከቱ', 'Watch Video', 'Watch Video'))}
                <ExternalLink size={12} />
              </span>
            </a>
          );
        })()}
      </div>

      <div className="video-card-body">
        <small className="video-date">{date}</small>
        <h3>
          {embed.type !== 'youtube' && embed.type !== 'mp4' ? (
            <a href={(embed as any).src} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{title}</a>
          ) : title}
        </h3>
        {summary && <p>{summary}</p>}
        <ShareButtons title={title} url={item.video_url} />
      </div>
    </article>
  );
}

// ── Public grid ───────────────────────────────────────────────────────────────
export function VideoCards({ limit }: { limit?: number }) {
  const { t } = useSite();
  const [items, setItems] = useState<VideoItem[] | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await (supabase as any)
        .from('video_news').select('*').eq('published', true)
        .order('created_at', { ascending: false }).limit(limit ?? 20);
      setItems(data ?? []);
    })();
  }, [limit]);

  if (!items?.length) return null;

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <Video size={13} style={{ display: 'inline', marginRight: 5 }} />
            {t(text('ቪዲዮ ዜናዎች', 'VIDEO NEWS', 'Video'))}
          </span>
          <h2>{t(text('የቪዲዮ ዜናዎች', 'Video News & Media', 'Video News'))}</h2>
        </div>
      </div>
      <div className="video-grid">
        {items.map(v => <VideoCard key={v.id} item={v} />)}
      </div>
    </div>
  );
}

// ── Admin panel ───────────────────────────────────────────────────────────────
export function VideoAdmin() {
  const { t } = useSite();
  const [items, setItems] = useState<VideoItem[]>([]);
  const [pending, setPending] = useState(false);
  const [am, setAm] = useState('');
  const [en, setEn] = useState('');
  const [sumAm, setSumAm] = useState('');
  const [sumEn, setSumEn] = useState('');
  const [url, setUrl] = useState('');
  const [thumb, setThumb] = useState('');

  const load = async () => {
    const { data } = await (supabase as any)
      .from('video_news').select('*').order('created_at', { ascending: false }).limit(50);
    setItems(data ?? []);
  };

  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!am.trim() || !en.trim() || !url.trim()) return;
    setPending(true);
    try {
      const row: Record<string, unknown> = {
        title: { am: am.trim(), en: en.trim(), ha: en.trim() },
        summary: { am: sumAm.trim(), en: sumEn.trim(), ha: sumEn.trim() },
        video_url: url.trim(),
        published: true,
      };
      if (thumb.trim()) row['thumbnail_url'] = thumb.trim();
      const { error } = await (supabase as any).from('video_news').insert(row);
      if (error) throw new Error(error.message ?? JSON.stringify(error));
      setAm(''); setEn(''); setSumAm(''); setSumEn(''); setUrl(''); setThumb('');
      await load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message
        : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as any).message) : JSON.stringify(err);
      alert(msg);
    } finally { setPending(false); }
  };

  const del = async (id: string) => {
    if (!confirm(t(text('ይሰርዙ?', 'Delete this video?', 'Delete?')))) return;
    await (supabase as any).from('video_news').delete().eq('id', id);
    await load();
  };

  return (
    <div>
      <form className="editor-form" style={{ maxWidth: 600, marginBottom: 28 }} onSubmit={add}>
        <label>{t(text('ርዕስ · አማርኛ', 'Title · Amharic', 'Title AM'))}<input className="field" value={am} onChange={e => setAm(e.target.value)} required /></label>
        <label>{t(text('ርዕስ · እንግሊዝኛ', 'Title · English', 'Title EN'))}<input className="field" value={en} onChange={e => setEn(e.target.value)} required /></label>
        <label>{t(text('ማጠቃለያ · አማርኛ', 'Summary · Amharic', 'Summary AM'))}<input className="field" value={sumAm} onChange={e => setSumAm(e.target.value)} /></label>
        <label>{t(text('ማጠቃለያ · እንግሊዝኛ', 'Summary · English', 'Summary EN'))}<input className="field" value={sumEn} onChange={e => setSumEn(e.target.value)} /></label>
        <label className="form-wide">
          {t(text('ቪዲዮ URL (YouTube / Shorts / Facebook / TikTok / .mp4)', 'Video URL (YouTube / Shorts / Facebook / TikTok / .mp4)', 'URL'))}
          <input className="field" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://youtu.be/… or https://tiktok.com/…" required />
        </label>
        <label className="form-wide">
          {t(text('የሽፋን ስዕል URL (አማራጭ — ለ Facebook/TikTok)', 'Custom Thumbnail URL (optional — for Facebook/TikTok)', 'Thumbnail URL (optional)'))}
          <input className="field" value={thumb} onChange={e => setThumb(e.target.value)} placeholder="https://…/image.jpg" />
        </label>
        <div className="form-wide">
          <button className="btn-primary" type="submit" disabled={pending}>
            {t(text('ቪዲዮ ጨምር', 'Add Video', 'Add'))}
          </button>
        </div>
      </form>

      <div className="document-list">
        {items.map(v => (
          <article className="admin-row" key={v.id}>
            <div className="min-w-0">
              <h3>{t(v.title)}</h3>
              <small>{v.video_url.slice(0, 70)} · {new Date(v.created_at).toLocaleDateString()}</small>
            </div>
            <div className="admin-row-actions">
              <button className="btn-ghost-icon" aria-label={t(text('ሰርዝ', 'Delete', 'Delete'))} onClick={() => del(v.id)}>✕</button>
            </div>
          </article>
        ))}
        {!items.length && <p className="empty-state">{t(text('ቪዲዮዎች የሉም።', 'No videos yet.', 'No videos.'))}</p>}
      </div>
    </div>
  );
}
