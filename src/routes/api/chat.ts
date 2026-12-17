import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// ─── IP rate limiter (10 req / 60 s per IP) ───────────────────────────────────
const _chatLimits = new Map<string, { count: number; resetAt: number }>();
function chatRateOk(request: Request): boolean {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const rec = _chatLimits.get(ip);
  if (!rec || now > rec.resetAt) {
    _chatLimits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (rec.count >= 10) return false;
  rec.count++;
  return true;
}

// ─── 8 exact Q&A pairs — answered instantly, no network call ─────────────────
// Keys are lowercased normalised snippets. First match wins.
const LOCAL_QA: Array<{
  triggers: string[];
  am: string;
  en: string;
}> = [
  {
    triggers: ["ስንት", "ዳይሬክቶሬ", "directorate", "work unit", "how many"],
    am: "በጽ/ቤቱ ውስጥ 5 ዋና ዋና የስራ ክፍሎች (ዳይሬክቶሬቶች) አሉ፦ 1) የኢኮቴ መሠረተ ልማት ዝርጋታና አስተዳደር ዳይሬክቶሬት፣ 2) የሶፍትዌርና ድህረ-ገጽ ልማትና አስተዳደር ዳይሬክቶሬት፣ 3) የሳይንስና ቴክኖሎጂ ፈጠራ ስራዎች ድጋፍ፣ ክትትልና አቅም ግንባታ ዳይሬክቶሬት፣ 4) የሰው ሀብት አስተዳደርና ልማት ዳይሬክቶሬት እና 5) የልማት ዕቅድና በጀት ዝግጅት አስተዳደር ዳይሬክቶሬት ናቸው።",
    en: "The office has 5 directorates: 1) ICT Infrastructure Deployment & Administration, 2) Software & Website Development & Administration, 3) Science & Technology Innovation Support & Capacity Building, 4) Human Resource Management & Development, and 5) Development Planning & Budget Preparation.",
  },
  {
    triggers: ["ሰነዶ", "download", "document", "pdf", "ቢሮ የሚለቃቸ"],
    am: "ከላይ ከሚገኙት 9 ዋና ሜኑዎች ውስጥ «ሰነዶች» የሚለው ውስጥ ገብተው እዚያ ውስጥ የሚለቀቁትን PDF ሰነዶች ማንበብ እና Download ማድረግ ይችላሉ።",
    en: "Open \"Documents\" from the top navigation menu to read and download all official PDF plans, guidelines, and announcements released by the office.",
  },
  {
    triggers: ["ስፔስፊኬሽ", "specification", "purchase spec", "የቴክ ድጋፍ", "tech support", "request form"],
    am: "ሁለቱም በአንድ ቦታ የሚገኙ ሲሆን፣ ከላይ ካሉት 9 ረድፎች ውስጥ «የአገልግሎት ጥያቄ» የሚለውን ሲጫኑት ያገኙታል። ሁለቱም ቅጾች እዚያ ውስጥ ይገኛሉ፤ የሚፈልጉትን መርጠው ይሙሉ።",
    en: "Both forms are in one place — click \"Service Request\" in the top navigation menu, choose either Purchase Specification or Tech Support, and submit your request.",
  },
  {
    triggers: ["መልዕክት", "አስተያየ", "ጥቆማ", "feedback", "suggestion", "contact", "ያግኙን"],
    am: "ከላይ ከሚገኙት 9 ረድፎች ውስጥ «ያግኙን» የሚለውን ሲጫኑ በመጀመሪያ «መልዕክት ይላኩልን» የሚለውን የመሙያ ቅጽ ያገኛሉ። ወደ ታች ሲወርዱ ደግሞ «አስተያየትና ጥቆማ» የሚሞሉበትን ሳጥን ያገኛሉ።",
    en: "Click \"Contact\" in the top navigation menu — at the top you will find the \"Send Us a Message\" form, and scrolling down you will find the \"Feedback & Suggestions\" box.",
  },
  {
    triggers: ["ስልጠና", "ethio coder", "training", "ምዝገባ", "course", "ኮርስ"],
    am: "ከስክሪኑ ጫፍ ላይ ወይም ከ 9 ዝርዝሮች ጫፍ ላይ በትንሹ «የስልጠና ምዝገባ» የሚል ጽሑፍ ያገኛሉ። እሱን ሲጫኑ የስልጠና ምዝገባ ቅጽ ያገኛሉ፤ ከእሱ በታች ደግሞ የ Ethio Coders ኮርሶችን እዚያው ሁሉንም ነገር ያገኛሉ።",
    en: "At the top edge of the navigation bar, click \"Training Registration\" — you will find the training registration form at the top and all Ethio Coders courses right below it.",
  },
  {
    triggers: ["vacancy", "ክፍት የስራ", "job", "አመልክት", "apply", "ቅጥር"],
    am: "ከ 9 ረድፎች ውስጥ «ሰነዶች» ይጫኑ፤ ከዚያ «ክፍት የስራ ቦታ» ይጫኑ፤ በመቀጠል «የስራ ቅጥር» የሚለውን አግኝተው «አመልክት» የሚለውን ሲጫኑ የማመልከቻ ቅጹ ይመጣልዎታል።",
    en: "Click \"Documents\" in the top menu, select the \"Vacancy\" tab, find the job posting, and click \"Apply\" to open the full application form.",
  },
  {
    triggers: ["ቡድን መሪ", "ባለሙያ", "team lead", "expert", "photo", "ፎቶ", "የስራ ክፍሎች"],
    am: "ከ 9 ረድፎች «የስራ ክፍሎች» የሚለውን ተጭነው «ተጨማሪ ያንብቡ» የሚለውን ሲጫኑ የቡድን መሪዎችን እና የባለሙያዎችን ስምና ፎቶ ያገኛሉ።",
    en: "Click \"Work Units\" in the top menu and click \"Read More\" on any of the 5 directorates to see its Team Lead and Experts with their names and photos.",
  },
  {
    triggers: ["መከታተያ", "track", "reference", "status", "ሁኔታ", "ቁጥር"],
    am: "ቅጹን ሞልተው ሲልኩ የሚመጣውን «የመከታተያ ቁጥር» የሆነ ቦታ Save አድርገው ያስቀምጡ። ከቆይታ በኋላ የመጀመሪያው ገጽ (Home Page) ላይ ወደ ታች ሲወርዱ የሚያገኙት «የጥያቄዎን ሁኔታ ያረጋግጡ» የሚለው Search ላይ የመከታተያ ቁጥርዎን አስገብተው Search ሲያደርጉ መልስ ይመጣል።",
    en: "Save the Reference Code shown after submitting your form, then scroll down on the Home Page to \"Check Request Status\", enter your code, and click Search to see the latest update.",
  },
  {
    triggers: ["9ኙ", "9 አገልግሎ", "ዋና ዋና አገልግሎ", "9 main service", "nine service", "what are the"],
    am: "ጽ/ቤቱ 9 ዋና ዋና አገልግሎቶችን ይሰጣል፦ 1) የአይሲቲ ክህሎት ስልጠና፣ 2) የዲጂታል ክፍል መምህራን ስልጠና፣ 3) የኢ-መንግሥት አገልግሎት ድጋፍ፣ 4) የፋይዳ ዲጂታል መታወቂያ፣ 5) የማኅበረሰብ ኢንተርኔት፣ 6) የቴክ ድጋፍ፣ 7) የጀማሪ ንግድና ፈጠራ ምክር፣ 8) የኢኮቴ ድርጅቶች ፈቃድ እና 9) የመሳሪያዎች ስፔስፊኬሽንና ጨረታ ግምገማ። ዝርዝሩን ከላይ «አገልግሎቶች» የሚለውን ተጭነው ያገኙታል።",
    en: "The office provides 9 services: ICT Skills Training, Digital Classroom Training, E-Gov Support, Fayda Digital ID, Community Internet, Tech Support, Startup & Innovation Advisory, ICT Licensing & Certification, and ICT Specification & Tender Review — click \"Services\" in the top menu for details.",
  },
  {
    triggers: ["ፋይዳ", "fayda", "digital id", "ብሔራዊ መታወቂያ", "e-gov", "ኢ-መንግሥት", "passport", "tin", "business licen"],
    am: "ጽ/ቤቱ ለፋይዳ ብሔራዊ ዲጂታል መታወቂያ ምዝገባ እንዲሁም ለፓስፖርት፣ ቢዝነስ ፈቃድ እና TIN የመስመር ላይ አገልግሎቶች ማብራሪያና ድጋፍ ይሰጣል። ዝርዝሩን ከላይ «አገልግሎቶች» ውስጥ ወይም በአካል ጽ/ቤቱን በመጎብኘት ማየት ይችላሉ።",
    en: "The office provides guidance and support for Fayda National Digital ID registration as well as online Passport, Business License, and TIN services. Open \"Services\" in the top menu for details or visit the office in person.",
  },
  {
    triggers: ["አድራሻ", "address", "ስልክ ቁጥር", "phone number", "የስራ ሰዓ", "working hour", "location", "ሰዓት"],
    am: "ጽ/ቤቱ የሚገኘው በሀላባ ዞን አቶቲ ኡሎ ወረዳ ሲሆን፣ የስራ ሰዓቱ ከሰኞ እስከ አርብ ከጠዋቱ 2:30 እስከ 11:30 ነው። በስልክ +251 927 904 461 ወይም በኢሜይል atotiiulloscitech@gmail.com ማግኘት ይችላሉ።",
    en: "The office is located in Wera Woreda, Halaba Zone. Working hours are Monday–Friday, 8:30 AM – 5:30 PM. Call +251 927 904 461 or email atotiiulloscitech@gmail.com.",
  },
  {
    triggers: ["ዜና", "ቪዲዮ", "news", "video", "ወቅታዊ", "latest", "update", "እንቅስቃሴ"],
    am: "ከላይ ከሚገኙት 9 ረድፎች ውስጥ «ዜና» የሚለውን ሲጫኑ ወቅታዊ የጽሑፍ ዜናዎችን ያገኛሉ፤ ወደ ታች ሲወርዱ ደግሞ የቪዲዮ ዜናዎችን መመልከት ይችላሉ።",
    en: "Click \"News\" in the top menu to read latest articles and announcements, and scroll down to watch official video updates.",
  },
  {
    triggers: ["staff login", "የሰራተኞች", "admin", "log in", "አስተዳዳሪ", "ሰራተኞ", "መግቢያ"],
    am: "የጽ/ቤቱ ባለሙያዎች ዜናዎችን፣ ሰነዶችን፣ ክፍት የስራ ቦታዎችን እና ጥያቄዎችን ለማስተዳደር ከላይ በስተቀኝ የሚገኘውን «የሰራተኞች መግቢያ» (Staff Login) ተጭነው በኢሜይልና በይለፍ ቃላቸው መግባት ይችላሉ።",
    en: "Authorized staff can click \"Staff Login\" in the top-right header to log in and manage news, documents, vacancies, team members, and incoming requests.",
  },
];

/** Returns instant local answer if the question matches a known Q&A, else null. */
function localAnswer(question: string, lang: "am" | "en"): string | null {
  const q = question.toLowerCase();
  for (const item of LOCAL_QA) {
    if (item.triggers.some((t) => q.includes(t.toLowerCase()))) {
      return lang === "am" ? item.am : item.en;
    }
  }
  return null;
}

// ─── Hardcoded fallback model list ───────────────────────────────────────────
const FALLBACK_MODELS = [
  "google/gemma-3-27b-it:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-72b-instruct:free",
  "mistralai/mistral-7b-instruct:free",
  "deepseek/deepseek-r1-distill-llama-70b:free",
];

// ─── Dynamic free-model list, cached 1 h ─────────────────────────────────────
const SKIP_RE = /r1|reason|thinking|vision|image|embed/i;
let modelCache: { ids: string[]; ts: number } = { ids: [], ts: 0 };

async function getFreeModels(): Promise<string[]> {
  if (modelCache.ids.length && Date.now() - modelCache.ts < 60 * 60_000) {
    return modelCache.ids;
  }
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : null,
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error(`models list HTTP ${res.status}`);
    const json = await res.json();
    const ids: string[] = (json?.data ?? [])
      .map((m: any) => m?.id as string)
      .filter((id: string) => id?.endsWith(":free") && !SKIP_RE.test(id))
      .slice(0, 8);
    if (ids.length) {
      modelCache = { ids, ts: Date.now() };
      return ids;
    }
  } catch (err) {
    console.error("[chat] getFreeModels failed:", err instanceof Error ? err.message : String(err));
  }
  return FALLBACK_MODELS;
}

// ─── Input schema ─────────────────────────────────────────────────────────────
const inputSchema = z.object({
  messages: z
    .array(z.object({ role: z.string(), content: z.string().max(500) }))
    .min(1)
    .max(40),
  lang: z.enum(["am", "en"]).optional().default("en"),
});

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ─── Key reader — SERVER ONLY, service-role bypasses RLS ─────────────────────
async function readKey(): Promise<string | null> {
  const env = (process.env["OPENROUTER_API_KEY"] ?? "").trim();
  if (env) return env;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any)
      .from("assistant_settings")
      .select("openrouter_api_key")
      .eq("id", 1)
      .maybeSingle();
    if (error) {
      console.error("[chat] readKey db error:", error.message);
      return null;
    }
    return (data as any)?.openrouter_api_key?.trim() || null;
  } catch (err) {
    console.error("[chat] readKey threw:", err instanceof Error ? err.message : String(err));
    return null;
  }
}

// ─── Live context (cached 5 min) ─────────────────────────────────────────────
let ctxCache: { text: string; ts: number } = { text: "", ts: 0 };

async function fetchContext(): Promise<string> {
  if (Date.now() - ctxCache.ts < 5 * 60_000) return ctxCache.text;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const admin = supabaseAdmin as any;
    const [{ data: news }, { data: docs }] = await Promise.all([
      admin.from("news_articles").select("title,date,category")
        .eq("published", true).order("created_at", { ascending: false }).limit(8),
      admin.from("documents").select("title,type,date")
        .eq("published", true).order("date", { ascending: false }).limit(6),
    ]);
    const fmt = (rows: any[] | null, fallbackType: string) =>
      (rows ?? []).map((r) => {
        const t = typeof r.title === "object"
          ? (r.title?.en ?? r.title?.am ?? "")
          : String(r.title ?? "");
        return `- [${r.category ?? r.type ?? fallbackType}] ${t.slice(0, 300)} (${r.date ?? ""})`;
      }).join("\n");
    const parts: string[] = [];
    if (news?.length) parts.push(`RECENT NEWS:\n${fmt(news, "news")}`);
    if (docs?.length)  parts.push(`DOCUMENTS:\n${fmt(docs, "doc")}`);
    ctxCache = { text: parts.join("\n\n"), ts: Date.now() };
  } catch { /* non-fatal */ }
  return ctxCache.text;
}

// ─── Single model call ───────────────────────────────────────────────────────
async function callModel(
  model: string,
  key: string,
  apiMessages: Array<{ role: string; content: string }>,
  outerSignal: AbortSignal,
): Promise<string | null> {
  const perModel = AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined;
  const signal = perModel && AbortSignal.any
    ? AbortSignal.any([outerSignal, perModel])
    : outerSignal;
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "HTTP-Referer": "https://wera-woreda-ict.gov.et",
        "X-Title": "Wera Woreda Innovation & Technology Office",
      },
      body: JSON.stringify({
        model,
        stream: false,
        max_tokens: 800,
        temperature: 0.4,
        messages: apiMessages,
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[chat] model failed: ${model} status=${res.status} body=${body.slice(0, 300)}`);
      if (res.status === 401 || res.status === 402) {
        throw Object.assign(new Error(`auth_${res.status}`), { stop: true });
      }
      return null;
    }
    const json = await res.json();
    const content: string | undefined = json?.choices?.[0]?.message?.content;
    if (!content?.trim()) {
      console.error(`[chat] model failed: ${model} status=200 body=${JSON.stringify(json).slice(0, 300)}`);
      return null;
    }
    return content.trim();
  } catch (err: any) {
    if (err?.stop) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[chat] model failed: ${model} error=${msg}`);
    return null;
  }
}

// ─── SSE reply ────────────────────────────────────────────────────────────────
function streamReply(replyText: string): Response {
  const enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(ctrl) {
      ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ text: replyText })}\n`));
      ctrl.enqueue(enc.encode(`data: [DONE]\n`));
      ctrl.close();
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
  });
}

// ─── Full system prompt with all 8 Q&As + 9 services baked in ────────────────
const SYSTEM_KNOWLEDGE = `
OFFICE: Wera Woreda Innovation & Technology Office (ወረዳ ፈጠራና ቴክኖሎጂ ጽ/ቤት), Halaba Zone, Central Ethiopia Region.
HEAD: Eng. Nuradini Shifa Mahamedi. PHONE: +251 927 904 461. EMAIL: atotiiulloscitech@gmail.com. FB: @werasnit.

5 DIRECTORATES:
1. ICT Infrastructure Deployment & Administration – School-Net/Woreda-Net, network maintenance, rural info centers.
2. Software & Website Development & Administration – govt digital systems, website/DB admin, Digital Kebele, tech support.
3. Science & Technology Innovation Support & Capacity Building – innovator support, Youth Innovation Lab, digital skills training.
4. Human Resource Management & Development – recruitment, appraisal, capacity building, staff records.
5. Development Planning & Budget Preparation – annual work plan, budget, project planning.

9 SERVICES:
1. ICT Skills Training – digital literacy for civil servants; register at /training.
2. Digital Classroom Teacher Training – tech integration for teachers.
3. E-Government Support – Passport, Business Licence, TIN, federal e-services; free, walk in.
4. Fayda Digital ID Registration – biometric ID for residents 15+; free.
5. Community Internet Centers – 15 rural centers; computer, Wi-Fi, printing & scanning; 2:30–10:30 ET.
6. Kebele & Sector Tech Support – repair, networking, software, data backup; /support; 48-hr SLA.
7. Startup & Innovation Advisory – coaching, incubator referral; free monthly sessions.
8. ICT Purchase Specification Request – submit at /support (Purchase Specification tab); free; track on homepage.
9. Document Library – official PDFs at /documents (plans, guidelines, tenders, vacancies).

NAVIGATION ANSWERS:
Q: Where are documents / PDFs? A: "Documents" in top nav → download PDFs.
Q: Where to fill purchase spec or tech support form? A: "Service Request" in top nav → choose form.
Q: Where to send message / feedback? A: "Contact" in top nav → message form + feedback box.
Q: Where to find training / Ethio Coders? A: "Training Registration" in top nav.
Q: Where to apply for vacancies? A: "Documents" → Vacancy tab → Apply button.
Q: Where to see team leads & experts? A: "Work Units" in top nav → Read More on any directorate.
Q: How to track a request? A: Save Reference Code → Home Page → "Check Request Status" → enter code.
Q: How many directorates? A: 5 directorates (listed above).
Q: What are the 9 services? A: ICT Skills Training, Digital Classroom Training, E-Gov Support, Fayda Digital ID, Community Internet, Tech Support, Startup Advisory, ICT Licensing, ICT Spec & Tender Review — see /services.
Q: How to get Fayda Digital ID or E-Gov support? A: Visit the office or open "Services" → "Fayda Digital ID Registration" / "E-Government Support".
Q: Office address, phone, hours? A: Wera Woreda, Halaba Zone. Mon–Fri 8:30 AM–5:30 PM. Phone +251 927 904 461, email atotiiulloscitech@gmail.com.
Q: Where to see news and videos? A: "News" in top menu → articles; scroll down for video updates.
Q: Where do staff log in? A: "Staff Login" button in the top-right header.

RULES: Answer concisely in 3-5 sentences. Match the user's language (Amharic or English). Only answer about this office. If unsure, give phone +251 927 904 461 or email atotiiulloscitech@gmail.com.
`.trim();

// ─── Route ────────────────────────────────────────────────────────────────────
export const Route = createFileRoute("/api/chat")({
  head: () => ({ meta: [] }),
  server: {
    handlers: {
      GET: async () => jsonRes({ ok: true }),

      POST: async ({ request }) => {
        if (!chatRateOk(request)) return jsonRes({ error: "rate_limited" }, 429);
        let raw: unknown;
        try {
          const txt = await request.text();
          if (txt.length > 60_000) return jsonRes({ error: "too_large" }, 413);
          raw = JSON.parse(txt);
        } catch {
          return jsonRes({ error: "bad_json" }, 400);
        }
        const parsed = inputSchema.safeParse(raw);
        if (!parsed.success) return jsonRes({ error: "invalid_input" }, 400);

        const { messages, lang } = parsed.data;
        const last = messages.at(-1);
        if (!last || last.role !== "user")
          return jsonRes({ error: "invalid_conversation" }, 400);

        // ── 1. Instant local match — zero network, zero delay ──────────────
        const instant = localAnswer(last.content, lang);
        if (instant) return streamReply(instant);

        // ── 2. Need OpenRouter key ─────────────────────────────────────────
        const key = await readKey();
        if (!key) {
          console.error("[chat] no OpenRouter key — set OPENROUTER_API_KEY in Secrets or admin AI tab");
          // Fall back to local knowledge rather than returning an error
          const fallback = localAnswer("track", lang); // generic "contact office" answer
          return streamReply(
            fallback ??
              (lang === "am"
                ? "ይቅርታ፣ ቁልፍ አልተዘጋጀም። ቢሮውን በ+251 927 904 461 ወይም atotiiulloscitech@gmail.com ያነጋግሩ።"
                : "Sorry, the AI key is not configured. Contact the office at +251 927 904 461 or atotiiulloscitech@gmail.com.")
          );
        }

        // ── 3. Build messages for OpenRouter ──────────────────────────────
        const ctx = await fetchContext();
        const langLabel = lang === "am" ? "Amharic" : "English";
        const system = SYSTEM_KNOWLEDGE +
          `\nAlways reply in ${langLabel}.` +
          (ctx ? `\n\nLIVE DATA:\n${ctx}` : "");

        const apiMessages = [
          { role: "system", content: system },
          ...messages.map((m) => ({ role: m.role, content: m.content.slice(0, 500) })),
        ];

        // ── 4. Try models ─────────────────────────────────────────────────
        const models = await getFreeModels();
        const deadline = AbortSignal.timeout ? AbortSignal.timeout(20_000) : request.signal;
        const combined = AbortSignal.any
          ? AbortSignal.any([request.signal, deadline])
          : request.signal;

        let reply: string | null = null;
        for (const model of models.slice(0, 5)) {
          if (combined.aborted) break;
          try {
            reply = await callModel(model, key, apiMessages, combined);
          } catch (err: any) {
            if (err?.stop) {
              const code = err.message.startsWith("auth_401") ? "auth" : "payment";
              return jsonRes({ error: code }, 502);
            }
          }
          if (reply) break;
        }

        // ── 5. All models failed — local knowledge fallback ───────────────
        if (!reply) {
          console.error("[chat] all models failed — returning local knowledge fallback");
          const fallback = localAnswer(last.content, lang);
          if (fallback) return streamReply(fallback);
          return streamReply(
            lang === "am"
              ? "ይቅርታ፣ አሁን ምላሽ ለመስጠት አልተቻለም። ቢሮውን በ+251 927 904 461 ወይም atotiiulloscitech@gmail.com ያነጋግሩ።"
              : "Sorry, all AI models are unavailable right now. Please contact the office at +251 927 904 461 or atotiiulloscitech@gmail.com."
          );
        }

        return streamReply(reply);
      },
    },
  },
});
