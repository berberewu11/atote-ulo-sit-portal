-- Simple unencrypted assistant settings row (id = 1).
-- The OpenRouter key is not a database credential; it is a third-party API
-- key with no access to this project, so plain storage is acceptable here.
-- Only database admins can read or write it via RLS.

CREATE TABLE IF NOT EXISTS public.assistant_settings (
  id integer PRIMARY KEY DEFAULT 1,
  openrouter_api_key text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed an empty row so upsert always works
INSERT INTO public.assistant_settings (id, openrouter_api_key)
VALUES (1, '')
ON CONFLICT (id) DO NOTHING;

GRANT SELECT ON public.assistant_settings TO authenticated;
GRANT INSERT, UPDATE ON public.assistant_settings TO authenticated;
GRANT ALL ON public.assistant_settings TO service_role;

ALTER TABLE public.assistant_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read assistant settings"
  ON public.assistant_settings FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins write assistant settings"
  ON public.assistant_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
