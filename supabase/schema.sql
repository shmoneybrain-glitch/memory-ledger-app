-- Memory Ledger database schema
-- Run this in Supabase SQL editor after creating a new project

-- Entries table
create table if not exists public.entries (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    tally_number int not null,
    created_at_iso timestamptz not null default now(),
    note text default '',
    trigger text default '',
    intensity int not null check (intensity >= 1 and intensity <= 10),
    photo_path text,
    photo_name text,
    video_path text,
    video_name text,
    audio_path text,
    audio_name text,
    audio_recorded boolean default false,
    created_at timestamptz default now(),
    unique (user_id, tally_number)
);

create index if not exists entries_user_id_idx on public.entries(user_id);
create index if not exists entries_user_created_idx on public.entries(user_id, created_at_iso desc);

-- Row level security
alter table public.entries enable row level security;

create policy "Users can view their own entries"
    on public.entries for select
    using (auth.uid() = user_id);

create policy "Users can insert their own entries"
    on public.entries for insert
    with check (auth.uid() = user_id);

create policy "Users can update their own entries"
    on public.entries for update
    using (auth.uid() = user_id);

create policy "Users can delete their own entries"
    on public.entries for delete
    using (auth.uid() = user_id);

-- Atomic entry creation: serializes per-user via advisory lock so concurrent
-- inserts can never collide on tally_number. Returns the inserted row.
-- Called via supabase.rpc('create_entry', { ... }) from the client.
create or replace function public.create_entry(
    p_note text,
    p_trigger text,
    p_intensity int,
    p_photo_path text default null,
    p_photo_name text default null,
    p_video_path text default null,
    p_video_name text default null,
    p_audio_path text default null,
    p_audio_name text default null,
    p_audio_recorded boolean default false
)
returns public.entries
language plpgsql
security definer
set search_path = public
as $func$
declare
    v_user uuid := auth.uid();
    v_next int;
    v_entry public.entries;
begin
    if v_user is null then
        raise exception 'not authenticated';
    end if;
    if p_intensity is null or p_intensity < 1 or p_intensity > 10 then
        raise exception 'intensity must be between 1 and 10';
    end if;
    perform pg_advisory_xact_lock(hashtext(v_user::text));
    select coalesce(max(tally_number), 0) + 1 into v_next
    from public.entries
    where user_id = v_user;
    insert into public.entries (
        user_id, tally_number, note, trigger, intensity,
        photo_path, photo_name, video_path, video_name,
        audio_path, audio_name, audio_recorded
    ) values (
        v_user, v_next, coalesce(p_note,''), coalesce(p_trigger,''), p_intensity,
        p_photo_path, p_photo_name, p_video_path, p_video_name,
        p_audio_path, p_audio_name, coalesce(p_audio_recorded, false)
    )
    returning * into v_entry;
    return v_entry;
end;
$func$;

grant execute on function public.create_entry(text, text, int, text, text, text, text, text, text, boolean) to authenticated;

-- Storage bucket for user media (run after creating 'memory-media' bucket in dashboard)
-- Bucket name: memory-media
-- Path convention: {user_id}/{entry_id}/{filename}

-- Storage policies (apply to memory-media bucket)
create policy "Users can upload to their own folder"
    on storage.objects for insert
    with check (
        bucket_id = 'memory-media'
        and auth.uid()::text = (storage.foldername(name))[1]
    );

create policy "Users can view their own media"
    on storage.objects for select
    using (
        bucket_id = 'memory-media'
        and auth.uid()::text = (storage.foldername(name))[1]
    );

create policy "Users can delete their own media"
    on storage.objects for delete
    using (
        bucket_id = 'memory-media'
        and auth.uid()::text = (storage.foldername(name))[1]
    );
