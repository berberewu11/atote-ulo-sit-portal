import { z } from "zod";
import { assistantFallback, assistantLanguage, assistantSchema, instantAnswer } from "./office-features";

// Exported for test compatibility â€” the first model in the list.
export const openRouterModel = "openrouter/free";

const MODELS = [
  "openrouter/free",
  "google/gemma-3-27b-it:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-72b-instruct:free",
];

const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().trim().min(1) }) })).min(1),
});

// â”€â”€ Key reader: public Supabase client (no service role needed) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function readApiKey(): Promise<string | null> {
  try {
    const url = process.env["SUPABASE_URL"];
    const publishable = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !publishable) return null;

    const res = await fetch(
      `${url}/rest/v1/assistant_settings?id=eq.1&select=openrouter_api_key&limit=1`,
      {
        headers: {
          apikey: publishable,
          Authorization: `Bearer ${publishable}`,
          Accept: "application/json",
        },
      }
    );
    if (!res.ok) {
      console.error(`[readApiKey] Supabase HTTP ${res.status}:`, await res.text().catch(() => ""));
      return null;
    }
    const rows: Array<{ openrouter_api_key: string }> = await res.json();
    const key = rows[0]?.openrouter_api_key?.trim() ?? "";
    return key || null;
  } catch (err) {
    console.error("[readApiKey] fetch failed:", err instanceof Error ? err.message : String(err));
    return null;
  }
}

// â”€â”€ Live context: news + documents titles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function fetchLiveContext(): Promise<string> {
  try {
    const url = process.env["SUPABASE_URL"];
    const publishable = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !publishable) return "";

    const headers = {
      apikey: publishable,
      Authorization: `Bearer ${publishable}`,
      Accept: "application/json",
    };

    const [newsRes, docsRes] = await Promise.all([
      fetch(`${url}/rest/v1/news_articles?published=eq.true&select=title,date,category&order=created_at.desc&limit=10`, { headers }),
      fetch(`${url}/rest/v1/documents?published=eq.true&select=title,type,date&order=date.desc&limit=8`, { headers }),
    ]);

    const newsRows: any[] = newsRes.ok ? await newsRes.json() : [];
    const docRows: any[] = docsRes.ok ? await docsRes.json() : [];

    const newsTitles = newsRows.map((n) => {
      const t = typeof n.title === "object" ? n.title?.en ?? n.title?.am : String(n.title);
      return `- [${n.category}] ${t} (${n.date})`;
    }).join("\n");

    const docTitles = docRows.map((d) => {
      const t = typeof d.title === "object" ? d.title?.en ?? d.title?.am : String(d.title);
      return `- [${d.type}] ${t} (${d.date})`;
    }).join("\n");

    const parts: string[] = [];
    if (newsTitles) parts.push(`RECENT NEWS:\n${newsTitles}`);
    if (docTitles) parts.push(`PUBLISHED DOCUMENTS:\n${docTitles}`);
    return parts.join("\n\n");
  } catch {
    return "";
  }
}

// â”€â”€ System prompt â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function buildSystemPrompt(language: "am" | "en", liveContext: string): string {
  const lang = language === "am" ? "Amharic" : "English";
  return (`You are the official AI assistant for Wera Woreda Innovation & Technology Office (á‰ áˆ€áˆ‹á‰£ á‹žáŠ• á‹¨á‹Œáˆ« á‹ˆáˆ¨á‹³ áŠ¢áŠ–á‰¬áˆ½áŠ•áŠ“ á‰´áŠ­áŠ–áˆŽáŒ‚ áŒ½/á‰¤á‰µ), Halaba Zone, Central Ethiopia Region.

LANGUAGE: Always reply in ${lang}. Match the user's language if they switch.

OFFICE IDENTITY:
- Full Amharic name: á‰ áˆ€áˆ‹á‰£ á‹žáŠ• á‹¨á‹Œáˆ« á‹ˆáˆ¨á‹³ áŠ¢áŠ–á‰¬áˆ½áŠ•áŠ“ á‰´áŠ­áŠ–áˆŽáŒ‚ áŒ½/á‰¤á‰µ
- Full English name: Wera Woreda Innovation & Technology Office
- Head: Eng. Nuradini Shifa Mahamedi (áŠ¢/áˆ­ áŠ‘áˆ¨á‹²áŠ• áˆºá‹ áˆ˜áˆáˆ˜á‹µ)
- Phone: +251 927 904 461 | Email: atotiiulloscitech@gmail.com
- Facebook: @werasnit | Zone site: halaba.gov.et
- Location: Wera Woreda, Halaba Zone, Central Ethiopia Region
- Office hours: Mondayâ€“Friday, 2:30â€“11:30 Ethiopian time

MISSION: To develop, implement, and scale science and IT works that significantly contribute to the woreda's social and economic development.

2030 VISION: Build the capacity to rapidly learn, develop, create, adapt, and use effective science and IT.

9 CORE VALUES: (1) Information is wealth (2) Our success and failure belong to all of us (3) Working for change (4) Service-mindedness (5) Integrity and sincerity (6) Always learning (7) Results are rewarded (8) Working together (9) Efficient and effective practice

5 DIRECTORATES:
1. ICT Infrastructure Deployment & Administration Directorate — School-Net/Woreda-Net deployment and repair; network and computer equipment maintenance; rural information centers; internet connectivity monitoring; ICT inventory.
2. Software & Website Development and Administration Directorate — Government digital service systems; website and database administration; information security and backups; Digital Kebele and paperless services; tech support requests.
3. Science & Technology Innovation Support, Monitoring and Capacity Building Directorate — Identifying and supporting innovators; Youth Innovation Lab; digital skills training; technology transfer monitoring; links with education and research institutions.
4. Human Resource Management & Development Directorate — Staff recruitment, placement and transfer; performance appraisal; capacity building and training plans; staff records management; ethics and discipline.
5. Development Planning & Budget Preparation Administration Directorate — Annual work plan; budget preparation and monitoring; plan performance reporting; project planning and evaluation; property and finance coordination.
1. ICT Skills Training â€” digital literacy for civil servants; register at /training
2. Digital Classroom Teacher Training â€” tech integration for teachers
3. E-Government Support â€” Passport, Business Licence, TIN, federal e-services; walk in, no fee
4. Fayda Digital ID Registration â€” biometric ID for residents 15+; free
5. Community Internet Centers â€” 15 rural centers; computer, Wi-Fi, printing & scanning; 2:30â€“10:30 ET
6. Kebele & Sector Tech Support â€” repair, networking, software, data backup; /support; 48-hr SLA
7. Startup & Innovation Advisory â€” business coaching, incubator referral; free monthly sessions

INITIATIVES: Digital Kebele (paperless all kebele offices); Youth Innovation Lab (space + mentorship for innovators).

ICT PURCHASE SPEC REQUEST: Submit at /support (Purchase Specification tab). Office prepares formal technical spec free. Track status on homepage using reference or phone number.

2019 HIGHLIGHTS: 1,024 trained; 1,372 devices maintained saving 1.8M Birr; LAN for 6 institutions; Wereda-Net to 4; 50 new + 122 renewed ICT competency certs.

RULES: Polite, accurate, concise. Never invent data. Never request passwords. Unknown â†’ "contact atotiiulloscitech@gmail.com or +251 927 904 461". Use links: /support /training /contact /services /about /documents /news /publications.

${liveContext ? `LIVE DATA:\n${liveContext}\n\n` : ""}Reply in ${lang}.`).trim();
}

// â”€â”€ Single model attempt â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function tryModel(
  model: string,
  key: string,
  systemPrompt: string,
  messages: Array<{ role: string; content: string }>,
  signal: AbortSignal,
  referer: string,
  fetchProvider: typeof fetch,
): Promise<{ answer: string | null; diagnostic: string | null }> {
  try {
    const res = await fetchProvider("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.any([signal, AbortSignal.timeout(22000)]),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "HTTP-Referer": referer,
        "X-Title": "Wera Woreda Innovation & Technology Office",
      },
      body: JSON.stringify({
        model,
        stream: false,
        max_tokens: 900,
        temperature: 0.4,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      const diag = `[OpenRouter Error: ${model} HTTP ${res.status} â€” ${body.slice(0, 200)}]`;
      console.error(diag);
      return { answer: null, diagnostic: diag };
    }

    const json = await res.json();
    const parsed = completionSchema.safeParse(json);
    if (!parsed.success) {
      const diag = `[OpenRouter Error: ${model} unexpected response â€” ${JSON.stringify(json).slice(0, 200)}]`;
      console.error(diag);
      return { answer: null, diagnostic: diag };
    }
    return { answer: parsed.data.choices[0]?.message.content ?? null, diagnostic: null };
  } catch (err) {
    const diag = `[OpenRouter Error: ${model} â€” ${err instanceof Error ? err.message : String(err)}]`;
    console.error(diag);
    return { answer: null, diagnostic: diag };
  }
}

// â”€â”€ Main export â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const _defaultReadKey = async () => null as string | null;

export async function answerAssistant(
  input: z.infer<typeof assistantSchema>,
  readKey: () => Promise<string | null> = _defaultReadKey,
  signal: AbortSignal,
  fetchProvider: typeof fetch = fetch,
) {
  const last = input.messages.at(-1);
  if (!last || last.role !== "user") throw new Error("Invalid conversation");

  const language = assistantLanguage(last.content, input.language);
  const fallback = () => assistantFallback(last.content, language);

  // Local FAQ shortcut â€” no API call needed
  const known = instantAnswer(last.content);
  if (known) return known.answer[language];

  try {
    const isTest = readKey !== _defaultReadKey;
    const key = (isTest ? await readKey() : await readApiKey())?.trim() ?? null;
    if (!key) return fallback();

    const [liveContext] = await Promise.all([fetchLiveContext()]);
    const systemPrompt = buildSystemPrompt(language, liveContext);
    const referer = "https://wera-woreda-ict.gov.et";

    const diagnostics: string[] = [];

    for (const model of MODELS) {
      if (signal.aborted) throw new Error("Cancelled");
      const { answer, diagnostic } = await tryModel(model, key, systemPrompt, input.messages, signal, referer, fetchProvider);
      if (answer) return answer;
      if (diagnostic) diagnostics.push(diagnostic);
    }

    // All models failed â€” in production append diagnostics so admin can see why
    if (!isTest && diagnostics.length) {
      return fallback() + "\n\n" + diagnostics.join("\n");
    }
    return fallback();
  } catch (err: unknown) {
    if (signal.aborted) throw new Error("Cancelled");
    return fallback();
  }
}


