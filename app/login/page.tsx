'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Mode = 'signin' | 'signup' | 'forgot';

export default function LoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<Mode>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    function clearMessages() {
        setError(null);
        setMsg(null);
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        clearMessages();
        setBusy(true);
        const supabase = createClient();
        try {
            if (mode === 'signin') {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                router.push('/ledger');
                router.refresh();
            } else if (mode === 'signup') {
                const { data, error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                if (data.session) {
                    router.push('/ledger');
                    router.refresh();
                } else {
                    setMsg('Check your email to confirm your account.');
                    setMode('signin');
                }
            } else if (mode === 'forgot') {
                const redirectTo = `${window.location.origin}/reset-password`;
                const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
                if (error) throw error;
                setMsg('A password reset link has been sent. Check your inbox.');
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setBusy(false);
        }
    }

    async function resendConfirmation() {
        if (!email) {
            setError('Enter your email above first.');
            return;
        }
        clearMessages();
        setBusy(true);
        const supabase = createClient();
        try {
            const { error } = await supabase.auth.resend({ type: 'signup', email });
            if (error) throw error;
            setMsg('Confirmation email sent. Check your inbox.');
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Could not resend');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-[380px]">
                <div className="text-center mb-10">
                    <div className="brand-mark text-[var(--accent-glow)]">Memory Ledger</div>
                    <div className="label-mark mt-2">private archive</div>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <div className="label-mark mb-2">email</div>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                        />
                    </div>
                    {mode !== 'forgot' && (
                        <div>
                            <div className="label-mark mb-2">password</div>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                            />
                        </div>
                    )}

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
                        {busy ? '...' : mode === 'signin' ? 'Enter' : mode === 'signup' ? 'Create account' : 'Send reset link'}
                    </button>
                </form>

                <div className="mt-6 text-center space-y-3">
                    {mode === 'signin' && (
                        <>
                            <div>
                                <button
                                    type="button"
                                    onClick={() => { setMode('forgot'); clearMessages(); }}
                                    className="text-[10px] text-[var(--text-faint)] hover:text-[var(--accent)] tracking-wider uppercase"
                                >
                                    Forgot password?
                                </button>
                            </div>
                            <div>
                                <button
                                    type="button"
                                    onClick={resendConfirmation}
                                    disabled={busy}
                                    className="text-[10px] text-[var(--text-faint)] hover:text-[var(--accent)] tracking-wider uppercase"
                                >
                                    Resend confirmation email
                                </button>
                            </div>
                        </>
                    )}
                    <div>
                        <button
                            type="button"
                            onClick={() => {
                                setMode(mode === 'signin' ? 'signup' : 'signin');
                                clearMessages();
                            }}
                            className="text-xs text-[var(--text-dim)] hover:text-[var(--accent-glow)] tracking-wider uppercase"
                        >
                            {mode === 'signin' ? 'No account? Sign up' : mode === 'signup' ? 'Have an account? Sign in' : 'Back to sign in'}
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
