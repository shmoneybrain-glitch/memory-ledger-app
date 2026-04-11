'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { intensityLabel } from '@/lib/intensity';

export default function MarkIt() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [intensity, setIntensity] = useState(6);
    const [busy, setBusy] = useState(false);
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (toastTimer.current) clearTimeout(toastTimer.current);
        };
    }, []);

    function showToast(msg: string) {
        setToast(msg);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 1600);
    }

    function toggle() {
        if (open) {
            setOpen(false);
        } else {
            setIntensity(6);
            setOpen(true);
        }
    }

    async function confirm() {
        if (busy) return;
        setBusy(true);
        const supabase = createClient();
        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) throw new Error('Not signed in');

            const { data: maxRow } = await supabase
                .from('entries')
                .select('tally_number')
                .eq('user_id', user.id)
                .order('tally_number', { ascending: false })
                .limit(1)
                .maybeSingle();
            const nextTally = (maxRow?.tally_number ?? 0) + 1;

            const { error: insertErr } = await supabase.from('entries').insert({
                user_id: user.id,
                tally_number: nextTally,
                note: '',
                trigger: 'moment',
                intensity,
            });
            if (insertErr) throw insertErr;

            setOpen(false);
            showToast('Logged');
            router.refresh();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : 'Save failed');
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-controls="mark-it-panel"
                className="w-full mt-3 px-4 py-3 text-[11px] uppercase tracking-[2px] border transition-colors"
                style={{
                    background: 'var(--bg-raised)',
                    borderColor: 'var(--accent-dim)',
                    color: 'var(--accent-glow)',
                    fontFamily:
                        '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                }}
            >
                Mark It
            </button>

            <div
                id="mark-it-panel"
                aria-hidden={!open}
                className="overflow-hidden transition-all duration-300 ease-out"
                style={{
                    marginTop: open ? 12 : 0,
                    maxHeight: open ? 360 : 0,
                    opacity: open ? 1 : 0,
                    border: open ? '1px solid var(--border, #2a2520)' : '1px solid transparent',
                    background: 'var(--bg-inset)',
                }}
            >
                <div className="px-6 pt-5 pb-5">
                    <div
                        className="text-center mb-4 text-[9px] uppercase"
                        style={{
                            color: 'var(--text-faint, #5a554e)',
                            letterSpacing: '1.8px',
                            fontFamily:
                                '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                        }}
                    >
                        A moment of weakness
                    </div>

                    <div className="flex items-baseline justify-center gap-2 mb-2 flex-wrap">
                        <span
                            className="font-light leading-none"
                            style={{
                                fontFamily: '"Iowan Old Style", Palatino, Georgia, serif',
                                fontSize: 28,
                                color: 'var(--accent-glow)',
                            }}
                        >
                            {intensity}
                        </span>
                        <span
                            className="text-[11px]"
                            style={{
                                color: 'var(--text-faint, #5a554e)',
                                fontFamily:
                                    '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                            }}
                        >
                            / 10
                        </span>
                        <span style={{ color: 'var(--text-faint, #5a554e)' }}>·</span>
                        <span
                            className="italic text-sm"
                            style={{
                                color: 'var(--accent)',
                                fontFamily: '"Iowan Old Style", Palatino, Georgia, serif',
                            }}
                        >
                            {intensityLabel(intensity)}
                        </span>
                    </div>

                    <input
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={intensity}
                        onChange={(e) => setIntensity(Number(e.target.value))}
                        aria-label="Intensity"
                        className="w-full accent-[var(--accent-glow)]"
                    />

                    <div className="flex gap-3 mt-4">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            disabled={busy}
                            className="flex-1 py-3 text-[11px] uppercase tracking-[1.5px] border transition-colors"
                            style={{
                                background: 'transparent',
                                color: 'var(--text-faint, #5a554e)',
                                borderColor: 'var(--border, #2a2520)',
                                fontFamily:
                                    '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={confirm}
                            disabled={busy}
                            className="flex-1 py-3 text-[11px] uppercase tracking-[1.5px] border transition-colors"
                            style={{
                                background: 'transparent',
                                color: 'var(--accent-glow)',
                                borderColor: 'var(--accent-dim)',
                                fontFamily:
                                    '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                            }}
                        >
                            {busy ? '...' : 'Log it'}
                        </button>
                    </div>
                </div>
            </div>

            {toast && (
                <div
                    className="fixed left-1/2 bottom-8 -translate-x-1/2 px-6 py-2.5 text-[11px] uppercase tracking-[2px] border z-[1500] transition-opacity"
                    style={{
                        background: 'var(--bg-raised)',
                        borderColor: 'var(--accent-dim)',
                        color: 'var(--accent-glow)',
                        fontFamily:
                            '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                    }}
                    role="status"
                    aria-live="polite"
                >
                    {toast}
                </div>
            )}
        </>
    );
}
