CREATE TABLE public.video_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title jsonb NOT NULL,
  summary jsonb NOT NULL DEFAULT '{"am":"","en":"","ha":""}'::jsonb,
  video_url text NOT NULL CHECK (char_length(video_url) >= 5),
  published boolean NOT NULL DEFAULT true
);

GRANT SELECT ON public.video_news TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.video_news TO authenticated;
GRANT ALL ON public.video_news TO service_role;

ALTER TABLE public.video_news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published videos public" ON public.video_news
  FOR SELECT TO anon, authenticated USING (published);

CREATE POLICY "Admins manage videos" ON public.video_news
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
