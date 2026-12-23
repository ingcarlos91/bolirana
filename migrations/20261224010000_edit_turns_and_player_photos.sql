-- edit turns and player photos

-- Correct the points of a throw that was recorded wrong (editor only).
create function public.update_turn(p_code text, p_turn_id uuid, p_points integer) returns public.turns
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_turn public.turns;
begin
  perform public.require_editor(p_code);
  update public.turns set points = p_points where id = p_turn_id returning * into v_turn;
  if not found then
    raise exception 'El lanzamiento no existe' using errcode = 'P0001';
  end if;
  return v_turn;
end;
$$;

-- One small photo per player, shown in the ranking. Stored inline as a data
-- URL: the app shrinks it to a thumbnail before upload, and the checks below
-- cap what the database accepts.
create table public.player_photos (
  player_key text primary key check (player_key = lower(btrim(player_key)) and char_length(player_key) between 1 and 40),
  image      text not null check (
    char_length(image) <= 90000
    and image ~ '^data:image/(jpeg|webp);base64,[A-Za-z0-9+/=]+$'
  ),
  updated_at timestamptz not null default now()
);
alter table public.player_photos enable row level security;
create policy "player_photos_select_all" on public.player_photos for select
  to anon, authenticated using (true);
revoke all on public.player_photos from anon, authenticated;
grant select on public.player_photos to anon, authenticated;

-- Only the editor sets photos: the person who registers the players takes
-- each one's picture.
create function public.set_player_photo(p_code text, p_name text, p_image text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.require_editor(p_code);
  insert into public.player_photos (player_key, image)
  values (lower(btrim(coalesce(p_name, ''))), p_image)
  on conflict (player_key) do update set image = excluded.image, updated_at = now();
  return true;
end;
$$;

create function public.delete_player_photo(p_code text, p_name text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.require_editor(p_code);
  delete from public.player_photos where player_key = lower(btrim(coalesce(p_name, '')));
  return found;
end;
$$;

grant execute on function
  public.update_turn(text, uuid, integer),
  public.set_player_photo(text, text, text),
  public.delete_player_photo(text, text)
to anon, authenticated;
