'use client';

import type { Entry } from '@/lib/types';
import { intensityColor, intensityHeight, intensityLabel } from '@/lib/intensity';

export default function Bottle({
    entry,
    onClick,
}: {
    entry: Entry;
    onClick?: () => void;
}) {
    const { glass, glow } = intensityColor(entry.intensity);
    const h = intensityHeight(entry.intensity);
    const heightPx = Math.round(h * 140);

    return (
        <button
            type="button"
            onClick={onClick}
            className="flex flex-col items-center group"
            title={`#${entry.tally_number} — ${intensityLabel(entry.intensity)}`}
        >
            <div
                style={{
                    width: 32,
                    height: heightPx,
                    background: glass,
                    borderRadius: '10px 10px 4px 4px',
                    boxShadow: `0 0 14px ${glow}55, inset -4px -4px 10px rgba(0,0,0,0.4), inset 4px 4px 10px rgba(255,255,255,0.12)`,
                    border: '1px solid rgba(0,0,0,0.4)',
                    position: 'relative',
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: -6,
                        left: 8,
                        right: 8,
                        height: 6,
                        background: '#3a2e20',
                        borderRadius: '3px 3px 0 0',
                    }}
                />
            </div>
            <div className="label-mark mt-2 group-hover:text-[var(--accent-glow)]">
                #{entry.tally_number}
            </div>
        </button>
    );
}
