-- Fix RLS infinite recursion on household_members.
--
-- The "members can read membership" policy queried household_members
-- itself, which re-triggers the policy -> infinite recursion (42P17).
-- Solution: a security definer helper that checks membership without
-- RLS, then every policy uses the helper instead of subqueries.
--
-- Run in Supabase SQL Editor. Safe to re-run.

-- ============================================================
-- 1. Helper functions (security definer = bypasses RLS internally)
-- ============================================================

-- Is the current user a member of the given household?
create or replace function public.is_household_member(p_household_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.household_members m
    where m.household_id = p_household_id and m.user_id = auth.uid()
  );
$$;

grant execute on function public.is_household_member(uuid) to authenticated, anon;

-- ============================================================
-- 2. Drop every recursive policy, recreate with the helper
-- ============================================================
drop policy if exists "members can read household" on public.households;
drop policy if exists "any authenticated user can create household" on public.households;
drop policy if exists "members can update household" on public.households;

drop policy if exists "members can read membership" on public.household_members;
drop policy if exists "user can insert self as member" on public.household_members;

drop policy if exists "members can read items" on public.items;
drop policy if exists "members can insert items" on public.items;
drop policy if exists "members can update items" on public.items;
drop policy if exists "members can delete items" on public.items;

drop policy if exists "members can read receipts" on public.receipts;
drop policy if exists "members can insert receipts" on public.receipts;
drop policy if exists "members can update receipts" on public.receipts;

drop policy if exists "members can read shopping lists" on public.shopping_lists;
drop policy if exists "members can insert shopping lists" on public.shopping_lists;
drop policy if exists "members can update shopping lists" on public.shopping_lists;

drop policy if exists "members can read shopping list items" on public.shopping_list_items;
drop policy if exists "members can insert shopping list items" on public.shopping_list_items;
drop policy if exists "members can update shopping list items" on public.shopping_list_items;
drop policy if exists "members can delete shopping list items" on public.shopping_list_items;

-- households
create policy "members can read household"
  on public.households for select
  using (public.is_household_member(id));

create policy "any authenticated user can create household"
  on public.households for insert
  with check (auth.uid() is not null);

create policy "members can update household"
  on public.households for update
  using (public.is_household_member(id));

-- household_members: read rows of households you belong to,
-- or your own row (via helper on household_id — no self-reference)
create policy "members can read membership"
  on public.household_members for select
  using (public.is_household_member(household_id));

create policy "user can insert self as member"
  on public.household_members for insert
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.households h where h.id = household_id)
  );

-- items
create policy "members can read items"
  on public.items for select
  using (public.is_household_member(household_id));

create policy "members can insert items"
  on public.items for insert
  with check (
    created_by = auth.uid()
    and public.is_household_member(household_id)
  );

create policy "members can update items"
  on public.items for update
  using (public.is_household_member(household_id));

create policy "members can delete items"
  on public.items for delete
  using (public.is_household_member(household_id));

-- receipts
create policy "members can read receipts"
  on public.receipts for select
  using (public.is_household_member(household_id));

create policy "members can insert receipts"
  on public.receipts for insert
  with check (
    uploaded_by = auth.uid()
    and public.is_household_member(household_id)
  );

create policy "members can update receipts"
  on public.receipts for update
  using (public.is_household_member(household_id));

-- shopping_lists
create policy "members can read shopping lists"
  on public.shopping_lists for select
  using (public.is_household_member(household_id));

create policy "members can insert shopping lists"
  on public.shopping_lists for insert
  with check (public.is_household_member(household_id));

create policy "members can update shopping lists"
  on public.shopping_lists for update
  using (public.is_household_member(household_id));

-- shopping_list_items (join through shopping_lists via helper)
create policy "members can read shopping list items"
  on public.shopping_list_items for select
  using (
    exists (
      select 1 from public.shopping_lists sl
      where sl.id = shopping_list_items.shopping_list_id
        and public.is_household_member(sl.household_id)
    )
  );

create policy "members can insert shopping list items"
  on public.shopping_list_items for insert
  with check (
    added_by = auth.uid()
    and exists (
      select 1 from public.shopping_lists sl
      where sl.id = shopping_list_id
        and public.is_household_member(sl.household_id)
    )
  );

create policy "members can update shopping list items"
  on public.shopping_list_items for update
  using (
    exists (
      select 1 from public.shopping_lists sl
      where sl.id = shopping_list_items.shopping_list_id
        and public.is_household_member(sl.household_id)
    )
  );

create policy "members can delete shopping list items"
  on public.shopping_list_items for delete
  using (
    exists (
      select 1 from public.shopping_lists sl
      where sl.id = shopping_list_items.shopping_list_id
        and public.is_household_member(sl.household_id)
    )
  );
