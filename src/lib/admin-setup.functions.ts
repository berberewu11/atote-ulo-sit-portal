import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

/**
 * claimFirstAdmin
 *
 * Calls the SECURITY DEFINER Postgres function `assign_first_admin` with the
 * currently authenticated user's ID.  The function inserts into user_roles
 * only when the table is empty — it is a no-op once any admin exists.
 *
 * Returns { claimed: true }  — role was granted (first user ever)
 *         { claimed: false } — admins already exist, nothing changed
 *
 * Throws if the RPC itself errors (network, missing function, etc.).
 *
 * The `assign_first_admin` function is defined in migration 0003 and is not
 * yet present in the auto-generated Database types, so we cast to any for
 * this single call.  Once Lovable regenerates types from the live schema the
 * cast can be removed.
 */
export const claimFirstAdmin = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (context.supabase as any).rpc('assign_first_admin', {
      p_user_id: context.userId,
    });
    if (error) throw new Error(error.message);
    return { claimed: data === true };
  });
