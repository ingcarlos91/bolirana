-- restart game

-- Start a game over: removes its throws and reopens it. When p_teams is given
-- the teams are replaced too (players changed, or a new draw); otherwise the
-- existing draw is kept.
create function public.restart_game(p_code text, p_game_id uuid, p_teams jsonb default null)
returns public.games
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_game public.games;
begin
  perform public.require_editor(p_code);
  if p_teams is not null and (jsonb_typeof(p_teams) <> 'array' or jsonb_array_length(p_teams) < 2) then
    raise exception 'Se necesitan al menos 2 equipos' using errcode = 'P0001';
  end if;
  delete from public.turns where game_id = p_game_id;
  update public.games
     set teams = coalesce(p_teams, teams),
         finished_at = null
   where id = p_game_id
  returning * into v_game;
  if not found then
    raise exception 'La partida no existe' using errcode = 'P0001';
  end if;
  return v_game;
end;
$$;

revoke all on function public.restart_game(text, uuid, jsonb) from public;
grant execute on function public.restart_game(text, uuid, jsonb) to anon, authenticated;
