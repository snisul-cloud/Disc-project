-- 기존 DB에 team_name 컬럼 추가 (SQL Editor에서 실행)

alter table participants
  add column if not exists team_name text not null default '';
