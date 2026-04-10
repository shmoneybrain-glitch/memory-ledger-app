'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setMsg(null);
        setBusy(true);
        const supabase = createClient();
        try {
            if (mode === 'signin') {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                router.push('/ledger');
                router.refresh();
            } else {
                const { data, error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                if (data.session) {
                    router.push('/ledger');
                    router.refresh();
                } else {
                    setMsg('Check your email to confirm your account.');
                }
            }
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
                        {busy ? '...' : mode === 'signin' ? 'Enter' : 'Create account'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setMode(mode === 'signin' ? 'signup' : 'signin');
                            setError(null);
                            setMsg(null);
                        }}
                        className="text-xs text-[var(--text-dim)] hover:text-[var(--accent-glow)] tracking-wider uppercase"
                    >
                        {mode === 'signin' ? 'No account? Sign up' : 'Have an account? Sign in'}
                    </button>
                </div>
            </div>
        </main>
    );
}
