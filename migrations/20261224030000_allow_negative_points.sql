-- allow negative points: the machine takes points away from a player who scores nothing

alter table public.turns drop constraint turns_points_check;
alter table public.turns add constraint turns_points_check check (points between -100000 and 100000);
