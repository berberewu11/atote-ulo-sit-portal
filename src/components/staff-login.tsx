import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { claimFirstAdmin } from '@/lib/admin-setup.functions';
import { useSite } from './site-shell';
import { text } from '@/lib/site-data';
import { Button } from './ui/button';

type Notice = { kind: 'error' | 'info'; msg: string };

export function StaffLogin() {
  const { t } = useSite();
  const navigate = useNavigate();
  const tryClaimFirstAdmin = useServerFn(claimFirstAdmin);

  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [email, setEmail] = useState('');

  async function afterAuth() {
    try {
      await tryClaimFirstAdmin();
    } catch (claimErr: unknown) {
      const msg = claimErr instanceof Error ? claimErr.message : String(claimErr);
      console.warn(`[assign_first_admin] ${msg}`);
    }
    await navigate({ to: '/admin', replace: true });
  }

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setNotice(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: String(form.get('password')),
      });
      if (error) throw error;
      await afterAuth();
    } catch (err: unknown) {
      setNotice({ kind: 'error', msg: err instanceof Error ? err.message : String(err) });
      setPending(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setNotice({ kind: 'error', msg: t(text('ኢሜይሉን ያስገቡ።', 'Enter your email address first.', 'Enter email.')) });
      return;
    }
    setPending(true);
    setNotice(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: (typeof window !== 'undefined' ? window.location.origin : '') + '/reset-password',
      });
      if (error) throw error;
      setNotice({ kind: 'info', msg: t(text('መለያው ካለ የማስጀመሪያ አገናኝ ወደ ኢሜይልዎ ይላካል።', 'If that account exists, a reset link has been sent.', 'Check email.')) });
    } catch (err: unknown) {
      setNotice({ kind: 'error', msg: err instanceof Error ? err.message : String(err) });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="staff-login-wrap">
      {notice && (
        <p role={notice.kind === 'error' ? 'alert' : 'status'} className={`staff-login-notice staff-login-notice-${notice.kind}`}>
          {notice.msg}
        </p>
      )}
      <form className="staff-signin" onSubmit={handleSignIn}>
        <label>
          {t(text('የሰራተኛ ኢሜይል', 'Staff email', 'Email'))}
          <input className="field" type="email" name="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          {t(text('የይለፍ ቃል', 'Password', 'Password'))}
          <input className="field" type="password" name="password" autoComplete="current-password" required />
        </label>
        <Button disabled={pending}>{t(text('ግባ', 'Sign in', 'Sign in'))}</Button>
        <Button type="button" variant="link" disabled={pending} onClick={handleResetPassword}>
          {t(text('የይለፍ ቃል ረሱ?', 'Forgot password?', 'Forgot password?'))}
        </Button>
      </form>
    </div>
  );
}
