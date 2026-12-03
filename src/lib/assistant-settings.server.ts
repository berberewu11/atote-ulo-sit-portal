async function encryptionKey() {
  const secret = process.env["OFFICE_ASSISTANT_ENCRYPTION_KEY"];
  if (!secret) throw new Error("Secure settings unavailable");
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function encryptKey(value: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await encryptionKey(),
    new TextEncoder().encode(value),
  );
  return `${btoa(String.fromCharCode(...iv))}.${btoa(String.fromCharCode(...new Uint8Array(encrypted)))}`;
}
export async function readOpenRouterKey() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("office_assistant_settings")
    .select("encrypted_key")
    .eq("id", "office")
    .maybeSingle();
  if (error) throw new Error("Settings unavailable");
  if (!data) return null;
  const [iv, value] = data.encrypted_key.split(".");
  if (!iv || !value) throw new Error("Invalid settings");
  const decoded = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: Uint8Array.from(atob(iv), (c) => c.charCodeAt(0)) },
    await encryptionKey(),
    Uint8Array.from(atob(value), (c) => c.charCodeAt(0)),
  );
  return new TextDecoder().decode(decoded);
}
