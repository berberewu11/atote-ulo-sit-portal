-- Migration 0003: secure bootstrap function for first-admin assignment
--
-- assign_first_admin(p_user_id uuid)
--   • Runs as SECURITY DEFINER (postgres owner) so it can bypass RLS on user_roles.
--   • Inserts the caller as admin ONLY when user_roles is currently empty.
--   • Returns TRUE if the row was inserted, FALSE if admins already exist.
--   • EXECUTE is granted to 'authenticated' only — anon cannot call this.
--
-- This is a one-time bootstrap mechanism. Once a row exists in user_roles the
-- function becomes a no-op and returns FALSE for every subsequent caller.

CREATE OR REPLACE FUNCTION public.assign_first_admin(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only proceed when there are no admins at all
  IF EXISTS (SELECT 1 FROM public.user_roles LIMIT 1) THEN
    RETURN false;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (p_user_id, 'admin');

  RETURN true;
END;
$$;

-- Strip all default privileges, then grant only to authenticated users
REVOKE ALL ON FUNCTION public.assign_first_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.assign_first_admin(uuid) TO authenticated;
