-- Add admin_response column and expand status enums on both request tables.
-- Idempotent: uses IF NOT EXISTS / OR REPLACE throughout.

-- service_requests
ALTER TABLE public.service_requests
  ADD COLUMN IF NOT EXISTS admin_response text NOT NULL DEFAULT '';

ALTER TABLE public.service_requests
  DROP CONSTRAINT IF EXISTS service_requests_status_check;
ALTER TABLE public.service_requests
  ADD CONSTRAINT service_requests_status_check
    CHECK (status IN ('pending','in_progress','assigned','scheduled','resolved'));

-- specification_requests
ALTER TABLE public.specification_requests
  ADD COLUMN IF NOT EXISTS admin_response text NOT NULL DEFAULT '';

-- Update the public RPC so it also returns admin_response
CREATE OR REPLACE FUNCTION public.get_request_status_by_code(p_code text)
RETURNS TABLE (
  reference      text,
  status         text,
  request_type   text,
  updated_at     timestamptz,
  admin_response text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text := upper(trim(p_code));
BEGIN
  RETURN QUERY
    SELECT
      sr.reference,
      sr.status,
      'it'::text          AS request_type,
      sr.created_at       AS updated_at,
      sr.admin_response
    FROM public.service_requests sr
    WHERE upper(trim(sr.reference)) = v_code
    LIMIT 1;

  IF FOUND THEN RETURN; END IF;

  RETURN QUERY
    SELECT
      spec.reference,
      spec.status,
      'spec'::text        AS request_type,
      spec.created_at     AS updated_at,
      spec.admin_response
    FROM public.specification_requests spec
    WHERE upper(trim(spec.reference)) = v_code
    LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.get_request_status_by_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_request_status_by_code(text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
