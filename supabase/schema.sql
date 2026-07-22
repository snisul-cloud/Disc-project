-- DISC 단체 진단 MVP 스키마
-- Supabase SQL Editor에서 실행하세요.

create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  admin_code text not null,
  target_count integer not null default 40,
  name_display_mode text not null default 'open'
    check (name_display_mode in ('open', 'alias', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  display_name text not null,
  team_name text not null default '',
  score_d integer not null,
  score_i integer not null,
  score_s integer not null,
  score_c integer not null,
  primary_type text not null check (primary_type in ('D', 'I', 'S', 'C')),
  secondary_type text not null check (secondary_type in ('D', 'I', 'S', 'C')),
  is_mixed boolean not null default false,
  answers integer[] not null,
  completed_at timestamptz not null default now(),
  unique (group_id, display_name)
);

create index if not exists participants_group_id_idx on participants(group_id);

-- 데모 그룹 (관리자 코드: admin2026)
insert into groups (code, admin_code, target_count)
values ('WORKSHOP2026', 'admin2026', 40)
on conflict (code) do nothing;

alter table groups enable row level security;
alter table participants enable row level security;

-- anon/authenticated 테이블 접근 권한 (없으면 permission denied)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table groups to anon, authenticated;
grant select, insert, update, delete on table participants to anon, authenticated;

-- MVP: anon 키로 참가/조회 가능 (관리자 코드는 앱에서 검증)
drop policy if exists "groups_select" on groups;
drop policy if exists "groups_insert" on groups;
drop policy if exists "groups_update" on groups;
drop policy if exists "participants_select" on participants;
drop policy if exists "participants_insert" on participants;
drop policy if exists "participants_update" on participants;
drop policy if exists "participants_delete" on participants;

create policy "groups_select" on groups for select using (true);
create policy "groups_insert" on groups for insert with check (true);
create policy "groups_update" on groups for update using (true);

create policy "participants_select" on participants for select using (true);
create policy "participants_insert" on participants for insert with check (true);
create policy "participants_update" on participants for update using (true);
create policy "participants_delete" on participants for delete using (true);
