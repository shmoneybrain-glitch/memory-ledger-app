'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TRIGGERS, type Trigger } from '@/lib/types';
import IntensitySlider from './IntensitySlider';

export default function RecordModal({ onClose }: { onClose: () => void }) {
    const router = useRouter();
    const [note, setNote] = useState('');
    const [trigger, setTrigger] = useState<Trigger | ''>('');
    const [intensity, setIntensity] = useState(5);
    const [file, setFile] = useState<File | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const supabase = createClient();
        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) throw new Error('Not signed in');

            // Compute next tally_number
            const { data: maxRow } = await supabase
                .from('entries')
                .select('tally_number')
                .eq('user_id', user.id)
                .order('tally_number', { ascending: false })
                .limit(1)
                .maybeSingle();
            const nextTally = (maxRow?.tally_number ?? 0) + 1;

            // Insert
            const { data: inserted, error: insertErr } = await supabase
                .from('entries')
                .insert({
                    user_id: user.id,
                    tally_number: nextTally,
                    note,
                    trigger,
                    intensity,
                })
                .select()
                .single();
            if (insertErr) throw insertErr;

            // Optional media upload
            if (file && inserted) {
                const path = `${user.id}/${inserted.id}/${file.name}`;
                const { error: upErr } = await supabase.storage
                    .from('memory-media')
                    .upload(path, file, { upsert: true });
                if (upErr) throw upErr;

                const kind = file.type.startsWith('image/')
                    ? 'photo'
                    : file.type.startsWith('video/')
                      ? 'video'
                      : 'audio';
                await supabase
                    .from('entries')
                    .update({
                        [`${kind}_path`]: path,
                        [`${kind}_name`]: file.name,
                    })
                    .eq('id', inserted.id);
            }

            router.refresh();
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Could not save');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={onClose}
        >
            <div
                className="card w-full max-w-[440px]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="label-mark mb-4">record a moment</div>
                <form onSubmit={submit} className="space-y-5">
                    <div>
                        <div className="label-mark mb-2">note</div>
                        <textarea
                            rows={4}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="What returned to you?"
                        />
                    </div>

                    <div>
                        <div className="label-mark mb-2">trigger</div>
                        <select
                            value={trigger}
                            onChange={(e) => setTrigger(e.target.value as Trigger | '')}
                        >
                            <option value="">—</option>
                            {TRIGGERS.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </div>

                    <IntensitySlider value={intensity} onChange={setIntensity} />

                    <div>
                        <div className="label-mark mb-2">attachment (optional)</div>
                        <input
                            type="file"
                            accept="image/*,video/*,audio/*"
                            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                            className="text-xs"
                        />
                    </div>

                    {error && (
                        <div className="text-xs text-[#c87060]">{error}</div>
                    )}

                    <div className="flex gap-3 justify-end pt-2">
                        <button
                            type="button"
                            className="btn-ghost"
                            onClick={onClose}
                            disabled={busy}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={busy}>
                            {busy ? '...' : 'Record'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
