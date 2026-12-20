create table public.workspaces(
 id text primary key check(id ~ '^[a-z0-9-]{4,40}$'),
 version bigint not null default 1,
 data jsonb not null check(jsonb_typeof(data)='object'),
 updated_at timestamptz default now()
);
alter table public.workspaces enable row level security;
revoke all on public.workspaces from anon, authenticated;
grant select,insert,update on public.workspaces to anon;
create policy server_only on public.workspaces for all to anon using (
 encode(sha256(convert_to(coalesce(current_setting('request.headers', true)::jsonb->>'x-workspace-key',''),'UTF8')),'hex') = 'SERVER_KEY_SHA256'
);
