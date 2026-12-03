// Minimal type stubs (no @vercel/node install needed)
interface VercelRequest { method?: string; headers: Record<string,string|string[]|undefined>; body?: any; socket?: any; }
interface VercelResponse { status(c:number):VercelResponse; json(d:any):void; setHeader(k:string,v:string):void; write(d:string):boolean; end():void; }

// ── Constants ────────────────────────────────────────────────────────────────
const MODELS = [
  "google/gemini-2.0-flash-exp:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-72b-instruct:free",
  "openrouter/free",
].filter(id => !/(r1|reason|thinking)/i.test(id));

const SYSTEM_PROMPT = `You are the official AI assistant for Wera Woreda Innovation & Technology Office (Halaba Zone, Central Ethiopia).
Phone: +251 926 485 325 | Email: wwsnit@gmail.com | Hours: Mon–Fri 2:30–11:30 ET
5 Directorates: ICT Infrastructure; Software & Website; Science & Innovation; HR; Planning & Budget.
7 Services: ICT Training; Digital Classroom Training; E-Gov Support (Passport/TIN/Business); Fayda ID; Community Internet Centers; Kebele Tech Support; Startup Advisory.
Answer concisely in 3-5 sentences in the user's language (Amharic or English). Never invent data. If unknown say "contact +251 926 485 325 or wwsnit@gmail.com".`;

// ── Supabase context cache (5-min TTL) ────────────────────────────────────────
let cachedContext = "";
let cacheExpiry = 0;

async function getLiveContext(): Promise<string> {
  if (Date.now() < cacheExpiry) return cachedContext;
  try {
    const url = process.env["VITE_SUPABASE_URL"] ?? process.env["SUPABASE_URL"] ?? "";
    const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_PUBLISHABLE_KEY"] ?? "";
    if (!url || !key) return "";
    const headers = { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" };
    const [nRes, dRes] = await Promise.all([
      fetch(`${url}/rest/v1/news_articles?published=eq.true&select=title,date,category&order=created_at.desc&limit=5`, { headers }),
      fetch(`${url}/rest/v1/documents?published=eq.true&select=title,type,date&order=date.desc&limit=5`, { headers }),
    ]);
    const news: any[] = nRes.ok ? await nRes.json() : [];
    const docs: any[] = dRes.ok ? await dRes.json() : [];
    const toTitle = (t: any) => typeof t === "object" ? (t?.en ?? t?.am ?? "") : String(t ?? "");
    const lines: string[] = [];
    if (news.length) lines.push("NEWS: " + news.map(n => `${toTitle(n.title).slice(0, 60)} (${n.date})`).join("; "));
    if (docs.length) lines.push("DOCS: " + docs.map(d => `${toTitle(d.title).slice(0, 60)} [${d.type}]`).join("; "));
    cachedContext = lines.join("\n");
    cacheExpiry = Date.now() + 5 * 60 * 1000;
    return cachedContext;
  } catch { return ""; }
}

// ── Rate limiter (10 req/min per IP) ─────────────────────────────────────────
const ipMap = new Map<string, { count: number; reset: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipMap.get(ip);
  if (!entry || now > entry.reset) {
    ipMap.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count++;
  return true;
}

// ── Handler ───────────────────────────────────────────────────────────────────
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const ip = String(req.headers["x-forwarded-for"] ?? req.socket?.remoteAddress ?? "anon");
  if (!checkRateLimit(ip)) return res.status(429).json({ error: "Too many requests" });

  const { messages, lang } = req.body ?? {};
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: "Bad request" });

  const apiKey = process.env["OPENROUTER_API_KEY"];
  if (!apiKey) return res.status(503).json({ error: "Service unavailable" });

  const liveContext = await getLiveContext();
  const langName = lang === "am" ? "Amharic" : "English";
  const systemContent = `${SYSTEM_PROMPT}${liveContext ? `\n${liveContext}` : ""}\nReply in ${langName}.`;

  const totalDeadline = Date.now() + 20_000;
  let lastError = "";

  for (let attempt = 0; attempt < Math.min(MODELS.length, 5); attempt++) {
    if (Date.now() > totalDeadline) break;
    const model = MODELS[attempt]!;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6_000);

    try {
      const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://wera-snit.gov.et",
          "X-Title": "Wera Woreda Innovation & Technology Office",
        },
        body: JSON.stringify({
          model,
          stream: true,
          max_tokens: 800,
          temperature: 0.4,
          messages: [{ role: "system", content: systemContent }, ...messages],
        }),
      });

      clearTimeout(timer);

      if (orRes.status === 429 || orRes.status >= 500) { lastError = `HTTP ${orRes.status}`; continue; }
      if (!orRes.ok || !orRes.body) { lastError = `HTTP ${orRes.status}`; continue; }

      // Stream SSE → client as plain text stream
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("X-Accel-Buffering", "no");

      const reader = (orRes.body as any).getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let hasContent = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") break;
          try {
            const delta = JSON.parse(data)?.choices?.[0]?.delta?.content;
            if (delta) { res.write(`data: ${JSON.stringify({ text: delta })}\n\n`); hasContent = true; }
          } catch { /* skip bad chunk */ }
        }
      }

      if (!hasContent) { lastError = "empty response"; res.end(); return; }
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    } catch (e: any) {
      clearTimeout(timer);
      lastError = e?.message ?? "timeout";
      console.error(`[chat api] ${model}: ${lastError}`);
    }
  }

  // All models failed
  res.status(502).json({ error: `All models failed: ${lastError}` });
}
