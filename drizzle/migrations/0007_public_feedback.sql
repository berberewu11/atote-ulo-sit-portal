CREATE TABLE public.public_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  message text NOT NULL CHECK (char_length(message) >= 5)
);

GRANT INSERT ON public.public_feedback TO anon, authenticated;
GRANT SELECT ON public.public_feedback TO authenticated;
GRANT ALL ON public.public_feedback TO service_role;

ALTER TABLE public.public_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public submit feedback"
  ON public.public_feedback FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins read feedback"
  ON public.public_feedback FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
