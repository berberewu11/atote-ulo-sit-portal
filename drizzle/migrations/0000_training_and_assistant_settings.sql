CREATE TABLE public.training_registrations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), reference text NOT NULL UNIQUE, full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 100), phone text NOT NULL CHECK (phone ~ '^\+?[0-9 ()-]{9,20}$'), kebele_school text NOT NULL CHECK (char_length(kebele_school) BETWEEN 2 AND 150), course text NOT NULL CHECK (course IN ('ethio-coders','ict-basics','network')), education_level text NOT NULL CHECK (education_level IN ('primary','secondary','college','graduate','other')));
GRANT SELECT ON public.training_registrations TO authenticated;
GRANT ALL ON public.training_registrations TO service_role;
ALTER TABLE public.training_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Office admins read training registrations" ON public.training_registrations FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.office_assistant_settings (id text PRIMARY KEY CHECK (id = 'office'), encrypted_key text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.office_assistant_settings TO service_role;
ALTER TABLE public.office_assistant_settings ENABLE ROW LEVEL SECURITY;