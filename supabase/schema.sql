-- 커리로그 데이터베이스 설계
-- Supabase > SQL Editor 에 통째로 붙여넣고 Run 하세요.
-- 모든 테이블은 RLS(행 수준 보안)로 "내 데이터는 나만" 보고 고칠 수 있게 막혀 있어요.

-- 사전 신청 (로그인 없이 저장, 읽기는 막음)
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
create policy "누구나 신청 가능" on public.waitlist for insert to anon, authenticated with check (true);

-- 프로필 (auth.users 와 1:1)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  title text not null default '',
  role text not null default '',
  years text not null default '',
  status text not null default '',
  credits int not null default 0,
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "내 프로필" on public.profiles for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- 가입하면 프로필 자동 생성
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- 경력 기록
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  period text not null default '',
  role text not null default '',
  category text not null default '프로젝트' check (category in ('프로젝트','성과','교육·자격','리더십','수상')),
  problem text not null default '',
  action text not null default '',
  result text not null default '',
  skills text[] not null default '{}',
  photo text,
  created_at timestamptz not null default now()
);
create index if not exists records_user_idx on public.records(user_id, created_at desc);
alter table public.records enable row level security;
create policy "내 기록" on public.records for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 분석한 공고
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null default '',
  position text not null default '',
  experience_years text not null default '',
  required jsonb not null default '[]',
  preferred jsonb not null default '[]',
  keywords text[] not null default '{}',
  source text not null default '',
  created_at timestamptz not null default now()
);
alter table public.jobs enable row level security;
create policy "내 공고" on public.jobs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 포트폴리오
create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete set null,
  company text not null default '',
  position text not null default '',
  match_score int not null default 0,
  skills jsonb not null default '[]',
  gaps text[] not null default '{}',
  selected_record_ids uuid[] not null default '{}',
  headline text not null default '',
  summary text not null default '',
  key_metrics jsonb not null default '[]',
  template text not null default '케이스 스터디',
  paid boolean not null default false,
  is_public boolean not null default false, -- 공유 링크 공개 여부
  cover text,
  created_at timestamptz not null default now()
);
alter table public.portfolios enable row level security;
create policy "내 포트폴리오" on public.portfolios for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "공개 링크는 누구나 읽기" on public.portfolios for select to anon, authenticated using (is_public and paid);

-- 결제 (토스페이먼츠 승인 후 서버에서만 기록)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  portfolio_id uuid references public.portfolios(id) on delete set null,
  plan text not null check (plan in ('single','bundle3')),
  amount int not null,
  method text not null default '',
  provider_payment_key text unique,
  status text not null default 'done',
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
create policy "내 결제 읽기" on public.payments for select to authenticated using (auth.uid() = user_id);
-- 결제 insert/update 는 서버(service role)에서만 합니다. 클라이언트 정책을 일부러 만들지 않았어요.
