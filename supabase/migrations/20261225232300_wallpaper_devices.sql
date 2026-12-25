create table public.wallpaper_devices (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 token_hash text not null unique check (length(token_hash)=64),
 expires_at timestamptz not null
);
alter table public.wallpaper_devices enable row level security;
revoke all on public.wallpaper_devices from public, anon, authenticated;
grant select,insert,update,delete on public.wallpaper_devices to service_role;
