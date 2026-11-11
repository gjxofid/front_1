-- 책방지도 초기 스키마 (docs/PLAN.md 5장). 아직 적용하지 않음: 4단계에서 Supabase 연결 후 적용.

create extension if not exists pgcrypto;

-- 회원 프로필 (auth.users 1:1)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  role text not null default 'user' check (role in ('user', 'admin'))
);

create table public.shops (
  id text primary key,
  name text not null,
  description text not null default '',
  address text not null,
  lat double precision not null,
  lng double precision not null,
  district text not null,
  has_cafe boolean not null default false,
  mood_tags text[] not null default '{}',
  hours text not null default '',
  photos text[] not null default '{}',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index shops_district_idx on public.shops (district);

create table public.themes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  cover_image text
);

create table public.theme_shops (
  theme_id uuid not null references public.themes (id) on delete cascade,
  shop_id text not null references public.shops (id) on delete cascade,
  primary key (theme_id, shop_id)
);
create index theme_shops_shop_idx on public.theme_shops (shop_id);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  shop_id text not null references public.shops (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index reviews_shop_idx on public.reviews (shop_id, created_at desc);
create index reviews_user_idx on public.reviews (user_id);

create table public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  shop_id text not null references public.shops (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, shop_id)
);
create index bookmarks_shop_idx on public.bookmarks (shop_id);

-- 관리자 여부. security definer라 profiles RLS를 다시 타지 않는다.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- 가입하면 프로필을 만든다 (닉네임 = 이메일 앞부분)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname) values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---- RLS ----
alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.themes enable row level security;
alter table public.theme_shops enable row level security;
alter table public.reviews enable row level security;
alter table public.bookmarks enable row level security;

-- 프로필: 닉네임은 리뷰에 보이므로 누구나 읽기. 본인은 닉네임만 바꿀 수 있다 (role은 컬럼 권한으로 막음).
create policy "profiles are readable" on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from authenticated;
grant update (nickname) on public.profiles to authenticated;

-- 서점·테마: 누구나 읽기, 관리자만 쓰기
create policy "shops are readable" on public.shops for select using (true);
create policy "admins manage shops" on public.shops for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "themes are readable" on public.themes for select using (true);
create policy "admins manage themes" on public.themes for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "theme_shops are readable" on public.theme_shops for select using (true);
create policy "admins manage theme_shops" on public.theme_shops for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 리뷰: 누구나 읽기, 본인만 쓰기·수정, 본인 또는 관리자만 삭제
create policy "reviews are readable" on public.reviews for select using (true);
create policy "users write own reviews" on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "users edit own reviews" on public.reviews for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owners or admins delete reviews" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- 저장: 본인 것만 보고 추가·삭제
create policy "users read own bookmarks" on public.bookmarks for select to authenticated
  using (user_id = (select auth.uid()));
create policy "users add own bookmarks" on public.bookmarks for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "users remove own bookmarks" on public.bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));
