-- harden grants
--
-- Some hosts (Supabase) grant every privilege on new public tables and
-- functions to the API roles by default. Remove what visitors must not have,
-- so access does not depend on row level security alone.

revoke all on public.editor_secret from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on public.games from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on public.turns from anon, authenticated;
revoke execute on function public.require_editor(text) from public, anon, authenticated;
