import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Loader2 } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// SPEAK BUTTON
// English  → window.speechSynthesis (en-US, always available)
// Amharic  → use speechSynthesis if an am/am-ET voice is installed (Edge);
//            otherwise show a small badge nudging the user to open Edge.
// ─────────────────────────────────────────────────────────────────────────────

function isAmharic(text: string) {
  return /[\u1200-\u137F]/.test(text);
}

/** Returns the best available Amharic voice, or null. */
function getAmharicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.startsWith('am')) ??
    voices.find((v) => v.lang.startsWith('am-ET')) ??
    null
  );
}

export function VoiceSpeakButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [showBadge, setShowBadge] = useState(false);

  // voices load asynchronously; re-render when they arrive
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const update = () => setVoicesLoaded(true);
    window.speechSynthesis.addEventListener('voiceschanged', update);
    // Chrome fires voiceschanged; call once immediately for Edge/Firefox
    if (window.speechSynthesis.getVoices().length > 0) setVoicesLoaded(true);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', update);
      window.speechSynthesis.cancel();
    };
  }, []);

  if (typeof window === 'undefined' || !window.speechSynthesis) return null;

  const isAm = isAmharic(text);

  const toggle = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      setShowBadge(false);
      return;
    }

    if (isAm) {
      const voice = getAmharicVoice();
      if (!voice) {
        // No Amharic voice installed — show nudge badge
        setShowBadge(true);
        return;
      }
      const utt = new SpeechSynthesisUtterance(text);
      utt.voice = voice;
      utt.lang = 'am-ET';
      utt.onend = () => setSpeaking(false);
      utt.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utt);
      setSpeaking(true);
      setShowBadge(false);
    } else {
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'en-US';
      utt.onend = () => setSpeaking(false);
      utt.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utt);
      setSpeaking(true);
    }
  };

  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <button
        type="button"
        className="voice-btn"
        title={speaking ? 'Stop reading' : isAm ? 'ጽሑፉን አንብብ' : 'Read aloud'}
        aria-label={speaking ? 'Stop reading' : 'Read aloud'}
        onClick={toggle}
        // force re-render after voices load so badge logic is fresh
        data-voices={voicesLoaded ? '1' : '0'}
      >
        {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
      </button>
      {showBadge && !speaking && (
        <span
          style={{
            position: 'absolute', bottom: 'calc(100% + 6px)', left: 0,
            whiteSpace: 'nowrap', background: '#12263F', color: '#fff',
            fontSize: 11, borderRadius: 8, padding: '4px 10px',
            boxShadow: '0 2px 10px rgba(0,0,0,.18)', zIndex: 10,
            lineHeight: 1.5,
          }}
          onClick={() => setShowBadge(false)}
          role="tooltip"
        >
          አማርኛ ድምፅ በ Microsoft Edge ላይ ይሰራል
        </span>
      )}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MIC BUTTON
// Always uses MediaRecorder → POST /api/transcribe (Groq Whisper auto-detect).
// Click once to start recording (pulsing red), click again (or 6 s auto-stop)
// to stop → transcribe → push text into chat and auto-submit.
// ─────────────────────────────────────────────────────────────────────────────

const AUTO_STOP_MS = 6000;

function pickMimeType(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const t of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) return t;
  }
  return '';
}

async function recordAudio(
  signal: AbortSignal,
  onAutoStop: () => void,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        const mimeType = pickMimeType();
        const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        const chunks: BlobPart[] = [];

        // Auto-stop after AUTO_STOP_MS
        const autoTimer = setTimeout(() => {
          if (mr.state === 'recording') {
            onAutoStop();
            mr.stop();
          }
        }, AUTO_STOP_MS);

        mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
        mr.onstop = () => {
          clearTimeout(autoTimer);
          stream.getTracks().forEach((t) => t.stop());
          resolve(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
        };
        mr.onerror = (e) => {
          clearTimeout(autoTimer);
          stream.getTracks().forEach((t) => t.stop());
          reject(new Error((e as any).error?.message ?? 'MediaRecorder error'));
        };

        // Manual stop via AbortController
        signal.addEventListener('abort', () => {
          clearTimeout(autoTimer);
          if (mr.state !== 'inactive') mr.stop();
        });

        mr.start();
      })
      .catch(reject);
  });
}

async function transcribeBlob(blob: Blob): Promise<string> {
  const ext = (blob.type.split('/')[1] ?? 'webm').split(';')[0];
  const form = new FormData();
  form.append('audio', blob, `audio.${ext}`);
  const res = await fetch('/api/transcribe', { method: 'POST', body: form });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error ?? `HTTP ${res.status}`);
  }
  const j = await res.json();
  return (j.text ?? '').trim();
}

export function VoiceMicButton({ onTranscript }: { onTranscript: (text: string) => void }) {
  const [phase, setPhase] = useState<'idle' | 'recording' | 'processing'>('idle');
  const abortRef = useRef<AbortController | null>(null);

  // SSR guard + feature check
  if (typeof window === 'undefined') return null;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return null;

  const stopRecording = () => {
    abortRef.current?.abort();
    abortRef.current = null;
  };

  const startRecording = async () => {
    setPhase('recording');
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const blob = await recordAudio(ctrl.signal, () => setPhase('processing'));
      if (ctrl.signal.aborted && blob.size < 500) return; // aborted before data
      setPhase('processing');
      const text = await transcribeBlob(blob);
      if (text) onTranscript(text);
    } catch (err) {
      const isAbort =
        (err instanceof DOMException && err.name === 'AbortError') ||
        (err instanceof Error && err.message === 'AbortError');
      if (!isAbort) {
        console.error('[VoiceMic]', err instanceof Error ? err.message : String(err));
      }
    } finally {
      setPhase('idle');
      abortRef.current = null;
    }
  };

  const handleClick = () => {
    if (phase === 'recording') {
      stopRecording();
    } else if (phase === 'idle') {
      startRecording();
    }
    // while 'processing', button is disabled — click does nothing
  };

  const label =
    phase === 'recording'  ? 'Stop recording' :
    phase === 'processing' ? 'Transcribing…'  :
                             'Start voice input';

  return (
    <button
      type="button"
      className={`voice-btn${phase === 'recording' ? ' voice-btn-recording' : phase === 'processing' ? ' voice-btn-active' : ''}`}
      title={label}
      aria-label={label}
      disabled={phase === 'processing'}
      onClick={handleClick}
    >
      {phase === 'processing'
        ? <Loader2 size={15} className="voice-spin" />
        : phase === 'recording'
        ? <MicOff size={15} />
        : <Mic size={15} />}
    </button>
  );
}
