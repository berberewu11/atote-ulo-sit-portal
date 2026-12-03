-- get_request_status_by_code(p_code text)
-- Public, SECURITY DEFINER function that searches service_requests and
-- specification_requests by exact reference code (case-insensitive, trimmed)
-- and returns ONLY safe, non-private fields. Never exposes email, phone, or
-- applicant personal data.
-- Grant EXECUTE to anon so the homepage tracker works without a service-role key.

CREATE OR REPLACE FUNCTION public.get_request_status_by_code(p_code text)
RETURNS TABLE (
  reference    text,
  status       text,
  request_type text,
  updated_at   timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text := upper(trim(p_code));
BEGIN
  -- IT / tech support requests
  RETURN QUERY
    SELECT
      sr.reference,
      sr.status,
      'it'::text        AS request_type,
      sr.created_at     AS updated_at
    FROM public.service_requests sr
    WHERE upper(trim(sr.reference)) = v_code
    LIMIT 1;

  IF FOUND THEN RETURN; END IF;

  -- Purchase specification requests
  RETURN QUERY
    SELECT
      spec.reference,
      spec.status,
      'spec'::text      AS request_type,
      spec.created_at   AS updated_at
    FROM public.specification_requests spec
    WHERE upper(trim(spec.reference)) = v_code
    LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.get_request_status_by_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_request_status_by_code(text) TO anon, authenticated;
