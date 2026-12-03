-- Atomic household creation: inserts household + creator membership
-- in one security-definer call, so the app gets the household id back
-- without the SELECT policy (which requires existing membership)
-- hiding the freshly created row.
--
-- Run in Supabase SQL Editor. Safe to re-run.

create or replace function public.create_household(p_name text)
returns table (id uuid, name text, invite_code text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_code text;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.households (name)
  values (p_name)
  returning id, invite_code into v_id, v_code;

  insert into public.household_members (household_id, user_id)
  values (v_id, auth.uid());

  return query select v_id, p_name, v_code;
end;
$$;

grant execute on function public.create_household(text) to authenticated;

-- Join a household by invite code atomically. Returns the household id,
-- or null when the code matches nothing (caller shows "not found").
-- Re-joining a household you're already in is a no-op returning the id.
create or replace function public.join_household(p_invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select id into v_id
  from public.households
  where invite_code = upper(p_invite_code);

  if v_id is null then
    return null;
  end if;

  insert into public.household_members (household_id, user_id)
  values (v_id, auth.uid())
  on conflict (household_id, user_id) do nothing;

  return v_id;
end;
$$;

grant execute on function public.join_household(text) to authenticated;
