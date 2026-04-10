'use client';

import { intensityLabel } from '@/lib/intensity';

export default function IntensitySlider({
    value,
    onChange,
}: {
    value: number;
    onChange: (n: number) => void;
}) {
    return (
        <div>
            <div className="flex justify-between items-baseline mb-2">
                <div className="label-mark">intensity</div>
                <div
                    className="text-xs italic"
                    style={{ color: 'var(--accent-glow)' }}
                >
                    {value} — {intensityLabel(value)}
                </div>
            </div>
            <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
            />
        </div>
    );
}
