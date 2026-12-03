import { createFileRoute } from "@tanstack/react-router";

// ─── IP rate limiter (3 req / 60 s per IP) ────────────────────────────────────
const _transcribeLimits = new Map<string, { count: number; resetAt: number }>();
function transcribeRateOk(request: Request): boolean {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const rec = _transcribeLimits.get(ip);
  if (!rec || now > rec.resetAt) {
    _transcribeLimits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (rec.count >= 3) return false;
  rec.count++;
  return true;
}

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const Route = createFileRoute("/api/transcribe")({
  head: () => ({ meta: [] }),
  server: {
    handlers: {
      GET: async () => jsonRes({ ok: true }),

      POST: async ({ request }) => {
        if (!transcribeRateOk(request)) return jsonRes({ error: "rate_limited" }, 429);
        const key = (process.env["GROQ_API_KEY"] ?? "").trim();
        if (!key) {
          console.error("[transcribe] GROQ_API_KEY not set");
          return jsonRes({ error: "no_key" }, 500);
        }

        let audioBlob: Blob;
        let filename = "audio.webm";

        const ct = request.headers.get("content-type") ?? "";

        if (ct.includes("multipart/form-data")) {
          // Browser sent FormData with an "audio" file field
          let form: FormData;
          try {
            form = await request.formData();
          } catch {
            return jsonRes({ error: "bad_form" }, 400);
          }
          const file = form.get("audio");
          if (!file || !(file instanceof Blob)) {
            return jsonRes({ error: "missing_audio" }, 400);
          }
          audioBlob = file;
          filename = (file as File).name ?? "audio.webm";
        } else if (ct.includes("application/json")) {
          // Fallback: { audioBase64, mimeType }
          let body: { audioBase64?: string; mimeType?: string };
          try {
            body = await request.json();
          } catch {
            return jsonRes({ error: "bad_json" }, 400);
          }
          if (!body.audioBase64) return jsonRes({ error: "missing_audioBase64" }, 400);
          const mimeType = body.mimeType ?? "audio/webm";
          const ext = mimeType.split("/")[1]?.split(";")[0] ?? "webm";
          filename = `audio.${ext}`;
          const bytes = Uint8Array.from(atob(body.audioBase64), (c) => c.charCodeAt(0));
          audioBlob = new Blob([bytes], { type: mimeType });
        } else {
          return jsonRes({ error: "unsupported_content_type" }, 415);
        }

        if (audioBlob.size < 100) {
          return jsonRes({ error: "audio_too_small" }, 400);
        }
        if (audioBlob.size > 25 * 1024 * 1024) {
          return jsonRes({ error: "audio_too_large" }, 413);
        }

        // Forward to Groq Whisper — no language hint so Whisper auto-detects
        // both Amharic and English accurately.
        const groqForm = new FormData();
        groqForm.append("file", audioBlob, filename);
        groqForm.append("model", "whisper-large-v3");
        groqForm.append("response_format", "json");

        try {
          const signal = AbortSignal.timeout ? AbortSignal.timeout(30_000) : undefined;
          const res = await fetch(
            "https://api.groq.com/openai/v1/audio/transcriptions",
            {
              method: "POST",
              signal: signal ?? null,
              headers: { Authorization: `Bearer ${key}` },
              body: groqForm,
            },
          );

          if (!res.ok) {
            const body = await res.text().catch(() => "");
            console.error(`[transcribe] Groq HTTP ${res.status}: ${body.slice(0, 300)}`);
            return jsonRes({ error: "upstream_failed", status: res.status }, 502);
          }

          const json = await res.json();
          const text: string = json?.text?.trim() ?? "";
          if (!text) {
            console.error("[transcribe] Groq returned empty text:", JSON.stringify(json).slice(0, 200));
            return jsonRes({ error: "empty_transcript" }, 502);
          }
          return jsonRes({ text });
        } catch (err) {
          console.error("[transcribe] fetch error:", err instanceof Error ? err.message : String(err));
          return jsonRes({ error: "network_error" }, 502);
        }
      },
    },
  },
});
