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
