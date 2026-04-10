import type { Entry } from '@/lib/types';
import { intensityLabel } from '@/lib/intensity';

export default function EntryCard({ entry }: { entry: Entry }) {
    const date = new Date(entry.created_at_iso);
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
