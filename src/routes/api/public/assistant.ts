import { createFileRoute } from "@tanstack/react-router";
import { assistantSchema, assistantFallback, assistantLanguage } from "@/lib/office-features";
export const Route = createFileRoute("/api/public/assistant")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (!origin || origin !== new URL(request.url).origin)
          return new Response("Forbidden", { status: 403 });
        if (Number(request.headers.get("content-length")) > 100000)
          return new Response("Too large", { status: 413 });
        let raw: unknown;
        try {
          const body = await request.text();
          if (body.length > 100000) return new Response("Too large", { status: 413 });
          raw = JSON.parse(body);
        } catch {
          return new Response("Invalid request", { status: 400 });
        }
        const parsed = assistantSchema.safeParse(raw);
        if (!parsed.success) return new Response("Invalid request", { status: 400 });
        const { messages, language } = parsed.data;
        const last = messages.at(-1);
        if (!last || last.role !== "user")
          return new Response("Invalid conversation", { status: 400 });
        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const emit = (value: object) =>
              controller.enqueue(encoder.encode(JSON.stringify(value) + "\n"));
            try {
              const { readOpenRouterKey } = await import("@/lib/assistant-settings.server");
              const { answerAssistant } = await import("@/lib/assistant-chat.server");
              emit({ text: await answerAssistant(parsed.data, readOpenRouterKey, request.signal) });
              emit({ done: true });
            } catch {
              if (!request.signal.aborted) {
                emit({ text: assistantFallback(last.content, assistantLanguage(last.content, language)) });
                emit({ done: true });
              }
            } finally {
              controller.close();
            }
          },
        });
        return new Response(stream, {
          headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
