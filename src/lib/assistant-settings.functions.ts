import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
export const saveAssistantSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      key: z
        .string()
        .trim()
        .regex(/^sk-or-v1-[A-Za-z0-9_-]{20,500}$/)
        .or(z.literal("")),
    }),
  )
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Administrator access required");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (!data.key) {
      const result = await supabaseAdmin
        .from("office_assistant_settings")
        .delete()
        .eq("id", "office");
      if (result.error) throw new Error("Unable to disconnect");
      return { connected: false };
    }
    const { encryptKey } = await import("./assistant-settings.server");
    const result = await supabaseAdmin.from("office_assistant_settings").upsert({
      id: "office",
      encrypted_key: await encryptKey(data.key),
      updated_at: new Date().toISOString(),
    });
    if (result.error) throw new Error("Unable to save settings");
    return { connected: true };
  });

