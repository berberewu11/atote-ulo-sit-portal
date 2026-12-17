import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Atom, MessageCircle, X, Send, RotateCcw, GraduationCap, ChevronDown, ChevronUp } from "lucide-react";
import type { UIMessage } from "ai";
import { Button } from "./ui/button";
import { Conversation, ConversationContent } from "./ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "./ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "./ai-elements/prompt-input";
import { Shimmer } from "./ai-elements/shimmer";
import { useSite } from "./site-shell";
import { text, ui, type LocalText } from "@/lib/site-data";
import { assistantTitle, assistantLanguage, trainingTitle } from "@/lib/office-features";
import { VoiceSpeakButton, VoiceMicButton } from './assistant/voice-controls';

type OfficeMessage = UIMessage & { translated?: LocalText };

const MAX_INPUT = 500;

const FAIL_MSG = {
  am: "ይቅርታ፣ አሁን ምላሽ ለመስጠት አልተቻለም። ቢሮውን በ+251 927 904 461 ወይም atotiiulloscitech@gmail.com ያነጋግሩ።",
  en: "Sorry, I can't respond right now. Please contact the office at +251 927 904 461 or atotiiulloscitech@gmail.com.",
};

// ─── 8 numbered quick questions ───────────────────────────────────────────────
const QUICK_QS = [
  {
    am: "1. በቢሮ ውስጥ ስንት የስራ ክፍሎች (ዳይሬክቶሬቶች) አሉ?",
    en: "1. How many work units (directorates) are in the office?",
  },
  {
    am: "2. ቢሮ የሚለቃቸውን ነገሮች ለማንበብ እና Download ለማድረግ የት ላግኝ?",
    en: "2. Where can I read and download official documents released by the office?",
  },
  {
    am: "3. የግዢ ስፔስፊኬሽን ወይም የቴክ ድጋፍ ጥያቄ ቅጾችን የት መሙላት እችላለሁ?",
    en: "3. Where can I fill out Purchase Specification or Tech Support request forms?",
  },
  {
    am: "4. ስለ ቢሮ አገልግሎት መልዕክት ወይም አስተያየትና ጥቆማ ለመስጠት ከፈለግኩ የት ልግባ?",
    en: "4. Where can I send a message, feedback, or suggestion about office services?",
  },
  {
    am: "5. የስልጠና ምዝገባዎችን እና የ Ethio Coders ኮርሶችን የት ማግኘት እችላለሁ?",
    en: "5. Where can I find training registration and Ethio Coders courses?",
  },
  {
    am: "6. ክፍት የስራ ቦታ (Vacancy) ለማመልከት ቅጹን የት መሙላት እችላለሁ?",
    en: "6. Where can I apply for open job vacancies?",
  },
  {
    am: "7. ከ 5ቱ የስራ ክፍሎች ውስጥ የቡድን መሪዎችን እና ባለሙያዎችን ስምና ፎቶ የት ማየት እችላለሁ?",
    en: "7. Where can I see team leads and experts in the 5 directorates?",
  },
  {
    am: "8. የጠየቅኩትን ጥያቄ መልስ እና ሁኔታ እንዴት መከታተል እችላለሁ?",
    en: "8. How can I track the status and response of a request I submitted?",
  },
  {
    am: "9. ጽ/ቤቱ የሚሰጣቸው 9ኙ ዋና ዋና አገልግሎቶች ምን ምን ናቸው?",
    en: "9. What are the 9 main services provided by the office?",
  },
  {
    am: "10. የፋይዳ ዲጂታል መታወቂያ ምዝገባ እና የኢ-መንግሥት አገልግሎት ድጋፍ እንዴት ማግኘት እችላለሁ?",
    en: "10. How can I get support for Fayda Digital ID registration and E-Government services?",
  },
  {
    am: "11. የጽ/ቤቱ አድራሻ፣ ስልክ ቁጥር እና የስራ ሰዓት መቼ ነው?",
    en: "11. What is the office address, phone number, and working hours?",
  },
  {
    am: "12. ወቅታዊ ዜናዎችን እና የቪዲዮ እንቅስቃሴዎችን የት ማየት እችላለሁ?",
    en: "12. Where can I view latest news and video updates?",
  },
  {
    am: "13. የጽ/ቤቱ ሰራተኞች እና አስተዳዳሪዎች ወደ ሲስተሙ የት ይገባሉ?",
    en: "13. Where do office staff and admins log in to manage content?",
  },
] as const;

// ─── Instant local answers (mirrors api/chat.ts LOCAL_QA, client-side) ────────
const LOCAL_ANSWERS: Array<{ triggers: string[]; am: string; en: string }> = [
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
    am: "ከ 9 ረድፎች ውስጥ «ሰነዶች» ይጫኑ፤ ከዚያ «ክፍት የስራ ቦታ» ይጫኑ፤ «አመልክት» የሚለውን ሲጫኑ የማመልከቻ ቅጹ ይመጣልዎታል።",
    en: "Click \"Documents\" in the top menu, select the \"Vacancy\" tab, find the job posting, and click \"Apply\" to open the full application form.",
  },
  {
    triggers: ["ቡድን መሪ", "ባለሙያ", "team lead", "expert", "photo", "ፎቶ", "የስራ ክፍሎች"],
    am: "ከ 9 ረድፎች «የስራ ክፍሎች» የሚለውን ተጭነው «ተጨማሪ ያንብቡ» የሚለውን ሲጫኑ የቡድን መሪዎችን እና የባለሙያዎችን ስምና ፎቶ ያገኛሉ።",
    en: "Click \"Work Units\" in the top menu and click \"Read More\" on any of the 5 directorates to see its Team Lead and Experts with their names and photos.",
  },
  {
    triggers: ["መከታተያ", "track", "reference", "status", "ሁኔታ", "ቁጥር"],
    am: "ቅጹን ሞልተው ሲልኩ የሚመጣውን «የመከታተያ ቁጥር» Save አድርገው ያስቀምጡ። ከቆይታ በኋላ Home Page ላይ «የጥያቄዎን ሁኔታ ያረጋግጡ» Search ላይ ቁጥሩን አስገብተው Search ሲያደርጉ መልስ ይመጣል።",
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

function instantAnswer(question: string, lang: "am" | "en"): string | null {
  const q = question.toLowerCase();
  for (const item of LOCAL_ANSWERS) {
    if (item.triggers.some((t) => q.includes(t.toLowerCase()))) {
      return lang === "am" ? item.am : item.en;
    }
  }
  return null;
}

export function OfficeAssistant() {
  const { t, language } = useSite();
  const lang = language === "am" ? "am" : "en";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<OfficeMessage[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming">("ready");
  const [quickOpen, setQuickOpen] = useState(true);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open && status === "ready") textarea.current?.focus();
  }, [open, status]);
  useEffect(() => () => abort.current?.abort(), []);

  const send = async (value: string) => {
    const question = value.trim().slice(0, MAX_INPUT);
    if (!question || status !== "ready") return;

    const msgLang = assistantLanguage(question, lang);
    const user: OfficeMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: question }],
    };
    const history = [...messages, user];
    setMessages(history);
    setInput("");
    setQuickOpen(false); // collapse quick questions once user sends

    // ── Instant local answer — no network ───────────────────────────────
    const local = instantAnswer(question, msgLang);
    if (local) {
      setMessages([
        ...history,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          parts: [{ type: "text", text: local }],
        },
      ]);
      return;
    }

    // ── Remote call ──────────────────────────────────────────────────────
    setStatus("submitted");
    const controller = new AbortController();
    abort.current = controller;
    const id = crypto.randomUUID();
    let content = "";

    const apiMessages = history.map((m) => ({
      role: m.role,
      content: m.parts
        .filter((p) => p.type === "text")
        .map((p) => p.text)
        .join(""),
    }));

    const doFetch = async (attempt: number): Promise<Response> => {
      const res = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, lang: msgLang }),
      });
      if (res.status >= 400 && res.status < 500) {
        const err = await res.json().catch(() => ({}));
        throw Object.assign(new Error(err.error ?? `HTTP ${res.status}`), { noRetry: true });
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (err.error === "auth" || err.error === "payment" || err.error === "no_key") {
          throw Object.assign(new Error(err.error), { noRetry: true });
        }
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 1000));
          return doFetch(attempt + 1);
        }
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }
      if (!res.body) throw new Error("No response body");
      return res;
    };

    try {
      const res = await doFetch(1);
      setStatus("streaming");

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      const consume = (line: string) => {
        if (!line.startsWith("data: ")) return;
        const data = line.slice(6).trim();
        if (data === "[DONE]") return;
        try {
          const chunk = JSON.parse(data);
          if (chunk.text) {
            content += chunk.text;
            setMessages([
              ...history,
              { id, role: "assistant", parts: [{ type: "text", text: content }] },
            ]);
          }
        } catch { /* skip */ }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        lines.forEach(consume);
      }
      if (buf) consume(buf);

      if (!content.trim() && !controller.signal.aborted) throw new Error("Empty response");
    } catch (err: unknown) {
      if (!controller.signal.aborted) {
        const msg = FAIL_MSG[msgLang] ?? FAIL_MSG.en;
        setMessages([
          ...history,
          { id, role: "assistant", parts: [{ type: "text", text: msg }] },
        ]);
        console.error("[OfficeAssistant]", err instanceof Error ? err.message : String(err));
      }
    } finally {
      setStatus("ready");
      abort.current = null;
    }
  };

  return (
    <div className="office-assistant">
      {open && (
        <section className="assistant-panel" aria-label={t(assistantTitle)}>
          <header className="assistant-header">
            <span className="assistant-seal"><Atom /></span>
            <div>
              <h2>{t(assistantTitle)}</h2>
              <small>{t(text("ዌራ · የዲጂታል ረዳት", "WERA · DIGITAL ASSISTANT", "Wera"))}</small>
            </div>
            <Button
              variant="ghost" size="icon"
              title={t(text("ውይይቱን አጽዳ", "Clear conversation", "Clear"))}
              aria-label={t(text("ውይይቱን አጽዳ", "Clear conversation", "Clear"))}
              disabled={status !== "ready"}
              onClick={() => { setMessages([]); setQuickOpen(true); }}
            >
              <RotateCcw />
            </Button>
            <Button variant="ghost" size="icon" aria-label={t(ui.close)} onClick={() => setOpen(false)}>
              <X />
            </Button>
          </header>

          {/* ── Numbered quick questions ── */}
          <div className="assistant-quick-wrap">
            <button
              className="assistant-quick-toggle"
              type="button"
              onClick={() => setQuickOpen((v) => !v)}
              aria-expanded={quickOpen}
            >
              <span>
                {lang === "am"
                  ? "ፈጣን ጥያቄዎችን ይምረጡ"
                  : "Quick Questions"}
              </span>
              {quickOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {quickOpen && (
              <ol className="assistant-quick-list">
                {QUICK_QS.map((q, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className="assistant-quick-item"
                      disabled={status !== "ready"}
                      onClick={() => send(lang === "am" ? q.am : q.en)}
                    >
                      {lang === "am" ? q.am : q.en}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <Conversation className="assistant-conversation">
            <ConversationContent>
              {messages.length === 0 && (
                <div className="assistant-welcome">
                  <h3>{t(text("ሰላም! እንዴት ልርዳዎ?", "Hello! How can I help?", "Hello!"))}</h3>
                  <p>{t(text("ስለ ጽ/ቤታችን ምን ማወቅ ይፈልጋሉ?", "What would you like to know about our office?", "What would you like to know?"))}</p>
                </div>
              )}
              {messages.map((m) => (
                <Message key={m.id} from={m.role}>
                  <MessageContent>
                    {m.parts.map((part, i) =>
                      part.type === "text"
                        ? <MessageResponse key={i}>{part.text}</MessageResponse>
                        : null
                    )}
                    {m.role === "assistant" && (
                      <VoiceSpeakButton
                        text={m.parts.filter((p) => p.type === "text").map((p) => p.text).join("")}
                      />
                    )}
                  </MessageContent>
                </Message>
              ))}
              {status === "submitted" && (
                <Shimmer>{t(text("በማሰብ ላይ…", "Thinking…", "Thinking…"))}</Shimmer>
              )}
            </ConversationContent>
          </Conversation>

          <div className="assistant-composer">
            <PromptInput onSubmit={({ text: value }) => send(value)}>
              <PromptInputTextarea
                ref={textarea}
                name="message"
                value={input}
                maxLength={MAX_INPUT}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t(text("ጥያቄዎን ይጻፉ… (500 ቁምፊ)", "Ask a question… (500 chars)", "Ask a question…"))}
                aria-label={t(text("ጥያቄዎ", "Your question", "Question"))}
              />
              <PromptInputFooter className="justify-between">
                <Button asChild variant="link" size="sm">
                  <Link to="/training" search={{ course: undefined }} onClick={() => setOpen(false)}>
                    <GraduationCap />{t(trainingTitle)}
                  </Link>
                </Button>
                <VoiceMicButton onTranscript={(t) => setInput(t)} />
                <PromptInputSubmit
                  status={status}
                  disabled={status === "ready" && !input.trim()}
                  onStop={() => abort.current?.abort()}
                  aria-label={t(
                    status === "ready"
                      ? text("ላክ", "Send", "Send")
                      : text("አቁም", "Stop", "Stop")
                  )}
                  title={t(
                    status === "ready"
                      ? text("ላክ", "Send", "Send")
                      : text("አቁም", "Stop", "Stop")
                  )}
                >
                  {status === "ready" ? <Send /> : undefined}
                </PromptInputSubmit>
              </PromptInputFooter>
            </PromptInput>
          </div>
        </section>
      )}

      <Button
        className="assistant-launcher"
        aria-expanded={open}
        aria-label={t(assistantTitle)}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X /> : <MessageCircle />}
        <span>{t(assistantTitle)}</span>
      </Button>
    </div>
  );
}
