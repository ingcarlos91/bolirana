-- require editor code for writes
--
-- Reading stays open to every visitor. Writing now requires the editor code:
-- the direct write grants and policies are removed, and every write goes
-- through a function that checks the code first. The code is stored only as a
-- salted hash, in a table that the Data API cannot read.

create table public.editor_secret (
  id        boolean primary key default true check (id),
  salt      text not null,
  code_hash text not null
);
alter table public.editor_secret enable row level security;
-- No grants and no policies: only the functions below can reach this table.

drop policy "games_insert_all" on public.games;
drop policy "games_update_all" on public.games;
drop policy "games_delete_all" on public.games;
drop policy "turns_insert_all" on public.turns;
drop policy "turns_delete_all" on public.turns;
revoke insert, update, delete on public.games from anon, authenticated;
revoke insert, delete on public.turns from anon, authenticated;

create function public.editor_code_matches(p_code text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.editor_secret
    where code_hash = encode(sha256(convert_to(salt || coalesce(p_code, ''), 'UTF8')), 'hex')
  );
$$;

create function public.require_editor(p_code text) returns void
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.editor_code_matches(p_code) then
    raise exception 'Código incorrecto' using errcode = 'P0001';
  end if;
end;
$$;

create function public.editor_code_is_set() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.editor_secret);
$$;

-- Sets the code the first time. Afterwards it only changes with the current code.
create function public.set_editor_code(p_new_code text, p_current_code text default null) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_salt text := gen_random_uuid()::text;
begin
  if char_length(coalesce(p_new_code, '')) < 6 then
    raise exception 'El código debe tener al menos 6 caracteres' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.editor_secret) then
    perform public.require_editor(p_current_code);
  end if;
  insert into public.editor_secret (id, salt, code_hash)
  values (true, v_salt, encode(sha256(convert_to(v_salt || p_new_code, 'UTF8')), 'hex'))
  on conflict (id) do update set salt = excluded.salt, code_hash = excluded.code_hash;
  return true;
end;
$$;

create function public.create_game(p_code text, p_name text, p_target_score integer, p_teams jsonb)
returns public.games
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_game public.games;
begin
  perform public.require_editor(p_code);
  insert into public.games (name, target_score, teams)
  values (p_name, p_target_score, p_teams)
  returning * into v_game;
  return v_game;
end;
$$;

create function public.set_game_finished(p_code text, p_game_id uuid, p_finished boolean)
returns public.games
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_game public.games;
begin
  perform public.require_editor(p_code);
  update public.games
  set finished_at = case when p_finished then now() else null end
  where id = p_game_id
  returning * into v_game;
  if not found then
    raise exception 'La partida no existe' using errcode = 'P0001';
  end if;
  return v_game;
end;
$$;

create function public.delete_game(p_code text, p_game_id uuid) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.require_editor(p_code);
  delete from public.games where id = p_game_id;
  return found;
end;
$$;

create function public.add_turn(
  p_code text, p_game_id uuid, p_team_index integer, p_player_name text, p_points integer
) returns public.turns
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_turn public.turns;
begin
  perform public.require_editor(p_code);
  insert into public.turns (game_id, team_index, player_name, points)
  values (p_game_id, p_team_index, p_player_name, p_points)
  returning * into v_turn;
  return v_turn;
end;
$$;

create function public.delete_turn(p_code text, p_turn_id uuid) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.require_editor(p_code);
  delete from public.turns where id = p_turn_id;
  return found;
end;
$$;

-- Functions are executable by everyone by default; make that explicit and
-- keep the internal check out of the API.
revoke execute on function public.require_editor(text) from public;
grant execute on function
  public.editor_code_matches(text),
  public.editor_code_is_set(),
  public.set_editor_code(text, text),
  public.create_game(text, text, integer, jsonb),
  public.set_game_finished(text, uuid, boolean),
  public.delete_game(text, uuid),
  public.add_turn(text, uuid, integer, text, integer),
  public.delete_turn(text, uuid)
to anon, authenticated;
