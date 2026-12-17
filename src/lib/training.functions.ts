import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { trainingSchema } from "./office-features";

export const submitTraining = createServerFn({ method: "POST" })
  .validator(trainingSchema)
  .handler(async ({ data }) => {
    // Use the publishable key — training registration is a public write.
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error('Supabase configuration unavailable.');
    const reference = `ATOTE-TRAIN-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
    const res = await fetch(`${url}/rest/v1/training_registrations`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ ...data, reference }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error('[training_registrations insert]', res.status, body);
      throw new Error('Unable to save registration. Please try again.');
    }
    return { reference };
  });

export const getTrainingRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || !allowed) throw new Error("Administrator access required");
    const result = await context.supabase
      .from("training_registrations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (result.error) throw new Error("Unable to read registrations");
    return result.data;
  });
