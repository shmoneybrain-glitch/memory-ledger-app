export const INTENSITY_LABELS: Record<number, string> = {
    1: 'Passing thought',
    2: 'Faint pull',
    3: 'Lingering thought',
    4: 'Noticeable ache',
    5: 'Pulling at me',
    6: 'Heavy on my mind',
    7: 'Hard to shake',
    8: 'Consuming',
    9: 'Overwhelming',
    10: 'Unbearable',
};

export function intensityLabel(n: number): string {
    return INTENSITY_LABELS[Math.max(1, Math.min(10, Math.round(n)))] || '';
}

export function intensityColor(n: number): { glass: string; glow: string } {
    if (n <= 2) return { glass: 'linear-gradient(170deg,#a09868,#6a6040,#504830)', glow: '#b0a060' };
    if (n <= 4) return { glass: 'linear-gradient(170deg,#7888b8,#4a5580,#3a4060)', glow: '#7088c0' };
    if (n <= 6) return { glass: 'linear-gradient(170deg,#58b878,#3a7050,#2a5038)', glow: '#50b070' };
    if (n <= 8) return { glass: 'linear-gradient(170deg,#c050a0,#803060,#602048)', glow: '#c060a0' };
    return { glass: 'linear-gradient(170deg,#c04838,#802020,#501010)', glow: '#d04030' };
}

export function intensityHeight(n: number): number {
    return 0.75 + ((Math.max(1, Math.min(10, n)) - 1) / 9) * 0.6;
}
