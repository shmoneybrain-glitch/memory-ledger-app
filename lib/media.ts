import type { SupabaseClient } from '@supabase/supabase-js';
import type { Entry } from './types';
import type { EntryWithMedia, MediaKind } from '@/components/EntryCard';

const BUCKET = 'memory-media';
const SIGNED_URL_TTL = 3600; // 1 hour — links expire well before any reasonable session

function pickPath(e: Entry): { path: string | null; kind: MediaKind | null } {
    if (e.photo_path) return { path: e.photo_path, kind: 'photo' };
    if (e.video_path) return { path: e.video_path, kind: 'video' };
    if (e.audio_path) return { path: e.audio_path, kind: 'audio' };
    return { path: null, kind: null };
}

/**
 * Resolves signed URLs for any media-bearing entries in a single batch call.
 * Returns the entries enriched with media_url + media_kind. Entries without
 * media or with failed resolution are returned with media_url=null.
 *
 * Non-destructive: never throws — a storage outage degrades gracefully to
 * "no media URL" rather than blocking the page render.
 */
export async function withMediaUrls(
    supabase: SupabaseClient,
    entries: Entry[]
): Promise<EntryWithMedia[]> {
    const enriched: EntryWithMedia[] = entries.map((e) => {
        const { kind } = pickPath(e);
        return { ...e, media_kind: kind, media_url: null };
    });

    const pathToIndexes = new Map<string, number[]>();
    enriched.forEach((e, i) => {
        const { path } = pickPath(e);
        if (!path) return;
        const list = pathToIndexes.get(path) ?? [];
        list.push(i);
        pathToIndexes.set(path, list);
    });

    const paths = Array.from(pathToIndexes.keys());
    if (paths.length === 0) return enriched;

    try {
        const { data, error } = await supabase.storage
            .from(BUCKET)
            .createSignedUrls(paths, SIGNED_URL_TTL);
        if (error || !data) return enriched;
        for (const item of data) {
            if (!item.path || !item.signedUrl) continue;
            const idxs = pathToIndexes.get(item.path);
            if (!idxs) continue;
            for (const i of idxs) {
                enriched[i].media_url = item.signedUrl;
            }
        }
    } catch {
        // Best-effort: leave media_url as null
    }

    return enriched;
}
