-- Household onboarding under RLS
-- 1) households.insert policy must use WITH CHECK without a membership
--    precondition (the creator is not yet a member when the row is checked).
-- 2) Joining by invite code requires reading a household the user does not
--    belong to yet — expose only the id via a SECURITY DEFINER helper so the
--    invite code itself stays protected by the unique lookup.

-- Creator gets no read rights back, but the insert itself must pass.
drop policy if exists "any authenticated user can create household"
  on public.households;

create policy "any authenticated user can create household"
  on public.households for insert
  with check (auth.uid() is not null);

-- Look up a household id from its invite code, bypassing RLS for this single
-- narrow query so non-members can join.
create or replace function public.get_household_id_by_invite_code(p_invite_code text)
returns uuid
language sql
security definer
set search_path = public
as $$
  select id from public.households where invite_code = upper(p_invite_code);
$$;

grant execute on function public.get_household_id_by_invite_code(text)
  to authenticated;
