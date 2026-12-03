import { describe, expect, it, vi } from "vitest";
import { answerAssistant, openRouterModel } from "../lib/assistant-chat.server";
import { assistantFallback, assistantLanguage } from "../lib/office-features";

const question = "Explain a computer processor";
const input = { language: "am" as const, messages: [{ role: "user" as const, content: question }] };
const signal = () => new AbortController().signal;
describe("OpenRouter assistant safety", () => {
  it("uses the free model router and full conversation history", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: "A processor executes instructions." } }] })));
    const history = { ...input, messages: [{ role: "user" as const, content: "Hello" }, { role: "assistant" as const, content: "Hello!" }, ...input.messages] };
    expect(await answerAssistant(history, async () => "test-only-credential", signal(), fetcher)).toBe("A processor executes instructions.");
    const body = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(openRouterModel).toBe("openrouter/free");
    expect(body.model).toBe("openrouter/free");
    expect(body.messages.slice(1)).toEqual(history.messages);
    expect(body.messages[0].content).toContain("Reply in English.");
  });
  it("uses FAQ answers without contacting OpenRouter when no key is saved", async () => {
    const fetcher = vi.fn<typeof fetch>();
    expect(await answerAssistant(input, async () => null, signal(), fetcher)).toBe(assistantFallback(question, "en"));
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("returns FAQ answers when OpenRouter reaches a temporary limit", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 429 }));
    expect(await answerAssistant(input, async () => "test-only-credential", signal(), fetcher)).toBe(assistantFallback(question, "en"));
  });
  it("returns FAQ answers on timeouts, invalid replies and settings failure", async () => {
    for (const fetcher of [vi.fn<typeof fetch>().mockRejectedValue(new Error("Timeout")), vi.fn<typeof fetch>().mockResolvedValue(new Response('{"choices":[]}'))]) {
      expect(await answerAssistant(input, async () => "test-only-credential", signal(), fetcher)).toBe(assistantFallback(question, "en"));
    }
    expect(await answerAssistant(input, async () => { throw new Error("Settings unavailable"); }, signal())).toBe(assistantFallback(question, "en"));
  });
  it("answers in the typed language rather than the page language", () => {
    expect(assistantLanguage("What is a computer?", "am")).toBe("en");
    expect(assistantLanguage("ኮምፒውተር ምንድን ነው?", "en")).toBe("am");
  });
  it("uses verified bilingual office answers before model inference", async () => {
    const readKey = vi.fn<() => Promise<string | null>>();
    expect(await answerAssistant({ language: "en", messages: [{ role: "user", content: "የስራ ሰዓት?" }] }, readKey, signal())).toContain("2:30–11:30");
    expect(readKey).not.toHaveBeenCalled();
  });
});