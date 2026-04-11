'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const supabase = createClient();
        const { data: sub } = supabase.auth.onAuthStateChange((event) => {
            if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
                setReady(true);
            }
        });
        supabase.auth.getSession().then(({ data }) => {
            if (data.session) setReady(true);
        });
        return () => sub.subscription.unsubscribe();
    }, []);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setMsg(null);
        if (password !== confirm) {
            setError('Passwords do not match');
            return;
        }
        setBusy(true);
        const supabase = createClient();
        try {
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            setMsg('Password updated. Redirecting…');
            setTimeout(() => {
                router.push('/ledger');
                router.refresh();
            }, 1200);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-[380px]">
                <div className="text-center mb-10">
                    <div className="brand-mark text-[var(--accent-glow)]">Memory Ledger</div>
                    <div className="label-mark mt-2">set new password</div>
                </div>

                {!ready ? (
                    <div className="text-xs text-[var(--text-dim)] text-center">
                        Waiting for recovery link… If nothing happens, request a new link from the sign-in page.
                    </div>
                ) : (
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <div className="label-mark mb-2">new password</div>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                            />
                        </div>
                        <div>
                            <div className="label-mark mb-2">confirm password</div>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                autoComplete="new-password"
                            />
                        </div>

                        {error && (
                            <div className="text-xs text-[#c87060] border border-[#3a2420] bg-[#1a110f] px-3 py-2 rounded-sm">
                                {error}
                            </div>
                        )}
                        {msg && (
                            <div className="text-xs text-[var(--accent-glow)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-2 rounded-sm">
                                {msg}
                            </div>
                        )}

                        <button type="submit" className="primary w-full" disabled={busy}>
                            {busy ? '...' : 'Update password'}
                        </button>
                    </form>
                )}
            </div>
        </main>
    );
}
