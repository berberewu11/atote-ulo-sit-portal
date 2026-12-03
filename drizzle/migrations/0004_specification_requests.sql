CREATE TABLE public.specification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  reference text NOT NULL UNIQUE,
  office_name text NOT NULL CHECK (char_length(office_name) BETWEEN 2 AND 150),
  requester_name text NOT NULL CHECK (char_length(requester_name) BETWEEN 2 AND 100),
  phone text NOT NULL CHECK (phone ~ '^\+?[0-9 ()-]{9,20}$'),
  equipment_type text NOT NULL CHECK (equipment_type IN ('desktop','laptop','printer','scanner','photocopier','networking','other')),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 999),
  work_purpose text NOT NULL CHECK (char_length(work_purpose) >= 10),
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','prepared','delivered'))
);

GRANT INSERT ON public.specification_requests TO anon, authenticated;
GRANT SELECT, UPDATE ON public.specification_requests TO authenticated;
GRANT ALL ON public.specification_requests TO service_role;

ALTER TABLE public.specification_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public submit spec requests"
  ON public.specification_requests FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins read spec requests"
  ON public.specification_requests FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update spec requests"
  ON public.specification_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
