'use client';

import { useState } from 'react';
import Bottle from './Bottle';
import { intensityLabel } from '@/lib/intensity';
import type { EntryWithMedia } from './EntryCard';

export default function VaultChamber({ entries }: { entries: EntryWithMedia[] }) {
    const [selected, setSelected] = useState<EntryWithMedia | null>(null);

    return (
        <div>
            <div
                className="rounded-sm p-6"
                style={{
                    background:
                        'radial-gradient(ellipse at top, #1a1510 0%, #0d0a08 70%)',
                    border: '1px solid var(--border)',
                    minHeight: 260,
                }}
            >
                {entries.length === 0 ? (
                    <div className="text-center py-14">
                        <div className="label-mark">the vault is empty</div>
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-4 items-end justify-center">
                        {entries.map((e) => (
                            <Bottle
                                key={e.id}
                                entry={e}
                                onClick={() => setSelected(e)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {selected && (
                <div
                    className="fixed inset-0 z-40 flex items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.7)' }}
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="card w-full max-w-[420px]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-baseline mb-4">
                            <div className="label-mark">#{selected.tally_number}</div>
                            <div className="label-mark">
                                {new Date(selected.created_at_iso).toLocaleDateString()}
                            </div>
                        </div>
                        {selected.note && (
                            <p className="mb-4 whitespace-pre-wrap">{selected.note}</p>
                        )}
                        {selected.media_url && selected.media_kind === 'photo' && (
                            <div
                                className="mb-4 overflow-hidden rounded-sm"
                                style={{ border: '1px solid var(--border)' }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={selected.media_url}
                                    alt={selected.photo_name || 'attached photo'}
                                    style={{ display: 'block', width: '100%', height: 'auto' }}
                                />
                            </div>
                        )}
                        {selected.media_url && selected.media_kind === 'video' && (
                            <video
                                src={selected.media_url}
                                controls
                                preload="metadata"
                                className="mb-4"
                                style={{ width: '100%', borderRadius: 2, border: '1px solid var(--border)' }}
                            />
                        )}
                        {selected.media_url && selected.media_kind === 'audio' && (
                            <audio
                                src={selected.media_url}
                                controls
                                preload="metadata"
                                className="mb-4"
                                style={{ width: '100%' }}
                            />
                        )}
                        <div className="text-xs" style={{ color: 'var(--accent-glow)' }}>
                            {intensityLabel(selected.intensity)}
                            {selected.trigger && (
                                <span style={{ color: 'var(--text-dim)' }}>
                                    {' '}
                                    · {selected.trigger}
                                </span>
                            )}
                        </div>
                        <div className="mt-5 flex justify-end">
                            <button
                                className="btn-ghost"
                                onClick={() => setSelected(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
