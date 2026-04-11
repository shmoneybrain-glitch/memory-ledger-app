'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TRIGGERS, type Trigger } from '@/lib/types';
import IntensitySlider from './IntensitySlider';

const BUCKET = 'memory-media';

type MediaKind = 'photo' | 'video' | 'audio';

function detectKind(file: File): MediaKind {
    if (file.type.startsWith('image/')) return 'photo';
    if (file.type.startsWith('video/')) return 'video';
    return 'audio';
}

export default function RecordModal({ onClose }: { onClose: () => void }) {
    const router = useRouter();
    const [note, setNote] = useState('');
    const [trigger, setTrigger] = useState<Trigger | ''>('');
    const [intensity, setIntensity] = useState(5);
    const [file, setFile] = useState<File | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError(null);

        const supabase = createClient();
        let uploadedPath: string | null = null;

        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) throw new Error('Your session has expired. Please sign in again.');

            // Upload media FIRST so we never end up with a saved entry pointing
            // at a missing file. If upload fails, we abort before creating the entry.
            let photoPath: string | null = null;
            let photoName: string | null = null;
            let videoPath: string | null = null;
            let videoName: string | null = null;
            let audioPath: string | null = null;
            let audioName: string | null = null;

            if (file) {
                const safeName = file.name.replace(/[^\w.\-]+/g, '_');
                const objectId =
                    typeof crypto !== 'undefined' && 'randomUUID' in crypto
                        ? crypto.randomUUID()
                        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
                const path = `${user.id}/${objectId}/${safeName}`;

                const { error: upErr } = await supabase.storage
                    .from(BUCKET)
                    .upload(path, file, { upsert: false });
                if (upErr) throw new Error(`Upload failed: ${upErr.message}`);
                uploadedPath = path;

                const kind = detectKind(file);
                if (kind === 'photo') {
                    photoPath = path;
                    photoName = file.name;
                } else if (kind === 'video') {
                    videoPath = path;
                    videoName = file.name;
                } else {
                    audioPath = path;
                    audioName = file.name;
                }
            }

            // Atomic create via RPC. Tally numbering is serialized inside the
            // function with a per-user advisory lock, so concurrent calls cannot
            // collide on tally_number.
            const { error: rpcErr } = await supabase.rpc('create_entry', {
                p_note: note,
                p_trigger: trigger || '',
                p_intensity: intensity,
                p_photo_path: photoPath,
                p_photo_name: photoName,
                p_video_path: videoPath,
                p_video_name: videoName,
                p_audio_path: audioPath,
                p_audio_name: audioName,
            });
            if (rpcErr) throw new Error(rpcErr.message);

            setSaved(true);
            router.refresh();
            // Brief confirmation pause so the user actually sees "Saved"
            setTimeout(() => onClose(), 850);
        } catch (err: unknown) {
            // Clean up the orphaned upload if the entry insert failed
            if (uploadedPath) {
                try {
                    await supabase.storage.from(BUCKET).remove([uploadedPath]);
                } catch {
                    // best-effort cleanup; the original error is what matters
                }
            }
            setError(err instanceof Error ? err.message : 'Could not save your moment');
            setBusy(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={() => !busy && onClose()}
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
                            disabled={busy}
                        />
                    </div>

                    <div>
                        <div className="label-mark mb-2">trigger</div>
                        <select
                            value={trigger}
                            onChange={(e) => setTrigger(e.target.value as Trigger | '')}
                            disabled={busy}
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
                            disabled={busy}
                        />
                    </div>

                    {error && (
                        <div
                            className="text-xs px-3 py-2 rounded-sm"
                            style={{
                                color: '#c87060',
                                background: '#1a110f',
                                border: '1px solid #3a2420',
                            }}
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {saved && (
                        <div
                            className="text-xs px-3 py-2 rounded-sm text-center"
                            style={{
                                color: 'var(--accent-glow)',
                                background: 'var(--bg-inset)',
                                border: '1px solid var(--accent-dim)',
                            }}
                            role="status"
                            aria-live="polite"
                        >
                            Saved
                        </div>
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
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={busy || saved}
                        >
                            {saved ? 'Saved' : busy ? '...' : 'Record'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
