begin;
create table public.training_logs (
 owner uuid primary key references auth.users on delete cascade,
 revision bigint not null default 1,
 payload text not null
);
alter table public.training_logs enable row level security;
revoke all on public.training_logs from anon, authenticated;
grant select, insert, update on public.training_logs to authenticated;
create policy personal on public.training_logs for all to authenticated
 using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
commit;
