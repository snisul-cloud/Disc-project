-- 정책은 이미 있으므로 권한만 부여합니다. 이 내용만 실행하세요.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table groups to anon, authenticated;
grant select, insert, update, delete on table participants to anon, authenticated;
