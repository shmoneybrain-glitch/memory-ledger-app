import type { Entry } from '@/lib/types';
import { intensityLabel } from '@/lib/intensity';

export type MediaKind = 'photo' | 'video' | 'audio';

export type EntryWithMedia = Entry & {
    media_url?: string | null;
    media_kind?: MediaKind | null;
};

function deriveMediaKind(e: Entry): MediaKind | null {
    if (e.photo_path) return 'photo';
    if (e.video_path) return 'video';
    if (e.audio_path) return 'audio';
    return null;
}

export default function EntryCard({ entry }: { entry: EntryWithMedia }) {
    const date = new Date(entry.created_at_iso);
    const kind = entry.media_kind ?? deriveMediaKind(entry);
    const url = entry.media_url ?? null;

    return (
        <article className="card mb-3">
            <div className="flex justify-between items-baseline mb-3">
                <div className="label-mark">#{entry.tally_number}</div>
                <div className="label-mark">
                    {date.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                    })}
                </div>
            </div>
            {entry.note && (
                <p className="text-[var(--text)] mb-3 whitespace-pre-wrap">{entry.note}</p>
            )}

            {url && kind === 'photo' && (
                <div
                    className="mb-3 overflow-hidden rounded-sm"
                    style={{ border: '1px solid var(--border)' }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={url}
                        alt={entry.photo_name || `entry ${entry.tally_number} photo`}
                        loading="lazy"
                        style={{ display: 'block', width: '100%', height: 'auto' }}
                    />
                </div>
            )}
            {url && kind === 'video' && (
                <div className="mb-3">
                    <video
                        src={url}
                        controls
                        preload="metadata"
                        style={{ width: '100%', borderRadius: 2, border: '1px solid var(--border)' }}
                    />
                </div>
            )}
            {url && kind === 'audio' && (
                <div className="mb-3">
                    <audio src={url} controls preload="metadata" style={{ width: '100%' }} />
                </div>
            )}
            {!url && kind && (
                <div
                    className="text-[10px] mb-3 px-2 py-1 rounded-sm inline-block"
                    style={{
                        color: 'var(--text-faint)',
                        background: 'var(--bg-inset)',
                        border: '1px solid var(--border)',
                    }}
                >
                    {kind} attached
                </div>
            )}

            <div className="flex gap-4 text-xs">
                {entry.trigger && (
                    <span style={{ color: 'var(--text-dim)' }}>
                        trigger: <em>{entry.trigger}</em>
                    </span>
                )}
                <span style={{ color: 'var(--accent-glow)' }}>
                    {intensityLabel(entry.intensity)}
                </span>
            </div>
        </article>
    );
}
