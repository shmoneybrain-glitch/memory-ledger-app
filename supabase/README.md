# Supabase Setup

1. Create a new project at https://supabase.com
2. In the SQL editor, paste and run `schema.sql`
3. In Storage, create a new bucket named `memory-media` (Public: OFF)
4. Re-run the storage policy section of `schema.sql` if it didn't apply (it references `storage.objects`)
5. From Project Settings → API, copy the Project URL and `anon` public key into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

6. Under Authentication → URL Configuration, add your site URL (e.g. `http://localhost:3000` and your Vercel deployment URL).
