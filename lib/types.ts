export type Trigger =
    | 'moment'
    | 'memory'
    | 'song'
    | 'place'
    | 'loneliness'
    | 'anger'
    | 'regret'
    | 'curiosity'
    | 'dream'
    | 'photo'
    | 'random wave';

export const TRIGGERS: Trigger[] = [
    'moment',
    'memory',
    'song',
    'place',
    'loneliness',
    'anger',
    'regret',
    'curiosity',
    'dream',
    'photo',
    'random wave',
];

export interface Entry {
    id: string;
    user_id: string;
    tally_number: number;
    created_at_iso: string;
    note: string;
    trigger: Trigger | '';
    intensity: number;
    photo_path?: string | null;
    photo_name?: string | null;
    video_path?: string | null;
    video_name?: string | null;
    audio_path?: string | null;
    audio_name?: string | null;
    audio_recorded?: boolean;
    created_at: string;
}
