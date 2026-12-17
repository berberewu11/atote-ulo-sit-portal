import { z } from "zod";
import { text, featuredBookNews } from "./site-data";
export const trainingTitle = text("የስልጠና ምዝገባ", "Training Registration", "Training Registration");
export const assistantTitle = text("የጽ/ቤቱ AI ረዳት", "Office AI Assistant", "Office AI Assistant");
export const courses = {
  "ethio-coders": text("ኢትዮ ኮደርስ", "Ethio Coders", "Ethio Coders"),
  "ict-basics": text("መሰረታዊ የኢኮቴ ክህሎት", "ICT Fundamentals", "ICT Fundamentals"),
  network: text("የኔትወርክ መሰረታዊ ክህሎት", "Network Fundamentals", "Network Fundamentals"),
};
export const educationLevels = {
  primary: text("የመጀመሪያ ደረጃ", "Primary", "Primary"),
  secondary: text("ሁለተኛ ደረጃ", "Secondary", "Secondary"),
  college: text("ኮሌጅ / ዩኒቨርሲቲ", "College / University", "College"),
  graduate: text("ተመራቂ", "Graduate", "Graduate"),
  other: text("ሌላ", "Other", "Other"),
};
export const trainingSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{9,20}$/),
  kebele_school: z.string().trim().min(2).max(150),
  course: z.enum(["ethio-coders", "ict-basics", "network"]),
  education_level: z.enum(["primary", "secondary", "college", "graduate", "other"]),
});
export const assistantSchema = z.object({
  language: z.enum(["am", "en"]),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(12000),
      }),
    )
    .min(1)
    .max(100),
});
export const officeHours = {
  days: "Monday–Friday",
  start: "2:30",
  end: "11:30",
  timeSystem: "Ethiopian time",
};
export const knowledge = [
  {
    id: "hours",
    question: text("የስራ ሰዓት?", "Office hours?", "Office hours?"),
    keywords: /hours|open|time|ሰዓት|መቼ|ሰኞ/i,
    answer: text(
      "ጽ/ቤቱ ከሰኞ እስከ አርብ ከ2:30–11:30 በኢትዮጵያ ሰዓት ክፍት ነው።",
      "The office is open Monday–Friday, 2:30–11:30 Ethiopian time.",
      "Monday–Friday, 2:30–11:30 Ethiopian time.",
    ),
  },
  {
    id: "location",
    question: text("ጽ/ቤቱ የት ነው?", "Where is the office?", "Location?"),
    keywords: /location|where|address|የት|አድራሻ/i,
    answer: text(
      "ጽ/ቤቱ በአቶቲ ኡሎ ወረዳ፣ ሀላባ ዞን፣ ማዕከላዊ ኢትዮጵያ ክልል ይገኛል።",
      "The office serves Wera District in Halaba Zone, Central Ethiopia Region.",
      "Wera District, Halaba Zone.",
    ),
  },
  {
    id: "support",
    question: text("የኢኮቴ ድጋፍ?", "ICT support?", "ICT support?"),
    keywords: /maintenance|network|school.net|wereda.net|repair|support|ጥገና|ኔት|ድጋፍ/i,
    answer: text(
      "የኮምፒውተር ጥገና፣ ወረዳ-ኔት፣ ስኩል-ኔት እና የሶፍትዌር ድጋፍ ይሰጣል። [የአገልግሎት ጥያቄ ያቅርቡ](/support)፤ ተቋምዎንና ችግሩን ይግለጹ፣ የይለፍ ቃል አይላኩ።",
      "ICT maintenance includes computers, Wereda-Net, School-Net and software support. [Submit an IT support request](/support) with your institution and issue. Never share passwords.",
      "[IT support](/support)",
    ),
  },
  {
    id: "training",
    question: text("ለስልጠና እንዴት ልመዝገብ?", "Register for training?", "Training?"),
    keywords: /coders|training|course|register|ስልጠና|ኮደር|ምዝገባ|መዝገብ/i,
    answer: text(
      "በአቶቲ ኡሎ ወረዳ ያሉ ወጣቶች፣ ተማሪዎችና የመንግስት ሰራተኞች ለኢትዮ ኮደርስና ለኢኮቴ ስልጠና [እዚህ ይመዝገቡ](/training)። ቀናትና መቀመጫዎች ገና አልተረጋገጡም፤ ምዝገባ መቀበል የመቀመጫ ዋስትና አይደለም።",
      "Youth, students and civil servants in Wera can [register for ICT and Ethio Coders training](/training). Course dates and places are not confirmed; registration records your interest, not a guaranteed seat.",
      "[Register](/training)",
    ),
  },
  {
    id: "grants",
    question: text("የፈጠራ ድጋፍ?", "Innovation grants?", "Innovation?"),
    keywords: /grant|innovation|fund|ፈጠራ|ገንዘብ/i,
    answer: text(
      "የፈጠራና አቅም ግንባታ ቡድን የአካባቢ ፈጣሪዎችን ይደግፋል። የገንዘብ ድጋፍ መጠን፣ ብቃትና ቀነ ገደብ አልተረጋገጡም፤ [ጽ/ቤቱን ያነጋግሩ](/contact)።",
      "The Innovation & Capacity Building team supports local innovators. Grant amounts, eligibility and deadlines are not confirmed. [Contact the office](/contact) for current opportunities.",
      "[Contact](/contact)",
    ),
  },
  {
    id: "books",
    question: text("የሀላቢሳ መጽሐፍት?", "Halabisa books?", "Books?"),
    keywords: /book|mokshe|mohammed|halabisa|መጽሐፍ|መፅሓፍ|ሞክሼ|ሀላቢሳ/i,
    answer: text(
      featuredBookNews.body.am + "\n\n[ተጨማሪ ያንብቡ](/publications)",
      featuredBookNews.body.en + "\n\n[Read more](/publications)",
      "[Books](/publications)",
    ),
  },
];
export function instantAnswer(question: string) {
  return knowledge.find((item) => item.keywords.test(question));
}
export function assistantLanguage(question: string, preferred: "am" | "en"): "am" | "en" {
  if (/[\u1200-\u137f]/u.test(question)) return "am";
  if (/[a-z]/i.test(question)) return "en";
  return preferred;
}
export function assistantFallback(question: string, language: "am" | "en") {
  const known = instantAnswer(question);
  if (known) return known.answer[language];
  const intro = language === "am"
    ? "እነዚህ የጽ/ቤቱ የተረጋገጡ መረጃዎች ናቸው፦"
    : "Here is the office’s verified information:";
  return intro + "\n\n" + knowledge.filter((item) => ["hours", "location", "support", "training", "grants"].includes(item.id))
    .map((item) => item.answer[language]).join("\n\n");
}
export const assistantInstructions = `You are the helpful official digital assistant for Wera District Innovation & Technology Office (የአቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት), in Halaba Zone, Central Ethiopia. Respond accurately in the language of the user's latest message: Amharic or English. Help with office services and general user questions, while clearly distinguishing general guidance from official office facts. Use only the verified knowledge below for office facts. Never invent dates, grant amounts, eligibility, addresses, contact details or registration guarantees. Never ask for passwords or private registration data in chat. Do not claim access to applications, private records or live updates. Use relative markdown links /training, /support, /contact, /publications where relevant. If an office fact is unknown say contact the office. Keep answers concise. Knowledge: ${knowledge.map((k) => k.answer.en).join("\n")}`;
