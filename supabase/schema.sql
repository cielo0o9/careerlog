-- 핏폴리오 데이터베이스 설계
-- Supabase > SQL Editor 에 통째로 붙여넣고 Run 하세요.
-- 모든 테이블은 RLS(행 수준 보안)로 "내 데이터는 나만" 보고 고칠 수 있게 막혀 있어요.

-- 사전 신청 (로그인 없이 저장, 읽기는 막음)
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
drop policy if exists "누구나 신청 가능" on public.waitlist;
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
  email text not null default '',
  weekly_mail boolean not null default true, -- 주간 기록 알림 메일 받기
  created_at timestamptz not null default now()
);
-- 예전에 만든 표에도 새 칸을 채워 넣어요 (여러 번 실행해도 안전)
alter table public.profiles add column if not exists email text not null default '';
alter table public.profiles add column if not exists weekly_mail boolean not null default true;
alter table public.profiles enable row level security;
drop policy if exists "내 프로필" on public.profiles;
create policy "내 프로필" on public.profiles for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- 가입하면 프로필 자동 생성
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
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
drop policy if exists "내 기록" on public.records;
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
drop policy if exists "내 공고" on public.jobs;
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
  is_public boolean not null default true, -- 공유 링크 공개 여부 (결제한 것만 실제로 열려요)
  redact jsonb, -- 민감 정보 가림 설정
  cover text,
  created_at timestamptz not null default now()
);
alter table public.portfolios add column if not exists is_public boolean not null default true;
alter table public.portfolios add column if not exists redact jsonb;
alter table public.portfolios enable row level security;
drop policy if exists "내 포트폴리오" on public.portfolios;
create policy "내 포트폴리오" on public.portfolios for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- 공개 링크는 아래 public_portfolio() 함수로만 읽어요. (테이블을 통째로 열지 않음)

-- 결제 (포트원·KG이니시스 승인 확인 후 서버에서만 기록)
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
drop policy if exists "내 결제 읽기" on public.payments;
create policy "내 결제 읽기" on public.payments for select to authenticated using (auth.uid() = user_id);
-- 결제 insert/update 는 서버(service role)에서만 합니다. 클라이언트 정책을 일부러 만들지 않았어요.

-- ─────────────────────────────────────────────
-- 공개 포트폴리오 읽기 (로그인 없이 /p/[id])
-- 결제했고 공개로 둔 포트폴리오만, 화면에 필요한 값만 돌려줘요. (크레딧·이메일 등은 안 나감)
create or replace function public.public_portfolio(pid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'portfolio', to_jsonb(p) - 'user_id',
    'profile', jsonb_build_object('name', pr.name, 'title', pr.title, 'years', pr.years),
    'records', coalesce((select jsonb_agg(to_jsonb(r) - 'user_id') from public.records r where r.id = any(p.selected_record_ids)), '[]'::jsonb)
  )
  from public.portfolios p join public.profiles pr on pr.id = p.user_id
  where p.id = pid and p.is_public and p.paid;
$$;
grant execute on function public.public_portfolio(uuid) to anon, authenticated;

-- 결제 반영 (서버 service role 전용). 같은 결제가 두 번 와도 한 번만 반영돼요.
create or replace function public.apply_payment(
  p_user uuid, p_portfolio uuid, p_plan text, p_amount int, p_method text, p_key text
) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int := case when p_plan = 'bundle3' then 3 else 1 end;
begin
  perform set_config('app.trusted', 'on', true);
  insert into public.payments (user_id, portfolio_id, plan, amount, method, provider_payment_key)
  values (p_user, p_portfolio, p_plan, p_amount, p_method, p_key)
  on conflict (provider_payment_key) do nothing;
  if not found then return false; end if;
  update public.profiles set credits = credits + n - 1 where id = p_user;
  update public.portfolios set paid = true where id = p_portfolio and user_id = p_user;
  return true;
end; $$;
revoke all on function public.apply_payment(uuid, uuid, text, int, text, text) from public, anon, authenticated;

-- 크레딧 1개로 내보내기 (이미 결제한 건 그대로)
create or replace function public.use_credit(pid uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('app.trusted', 'on', true);
  if exists (select 1 from public.portfolios where id = pid and user_id = auth.uid() and paid) then return true; end if;
  update public.profiles set credits = credits - 1 where id = auth.uid() and credits > 0;
  if not found then return false; end if;
  update public.portfolios set paid = true where id = pid and user_id = auth.uid();
  return true;
end; $$;
grant execute on function public.use_credit(uuid) to authenticated;

-- 사용자가 직접 바꾸면 안 되는 값(크레딧, 결제 여부)은 막아요.
create or replace function public.protect_columns() returns trigger language plpgsql as $$
begin
  -- 사용자 요청일 때만 막고, 아래 결제 함수들(app.trusted)과 서버(service_role)는 통과
  if auth.role() = 'authenticated' and coalesce(current_setting('app.trusted', true), '') <> 'on' then
    if tg_table_name = 'profiles' then new.credits := old.credits; end if;
    if tg_table_name = 'portfolios' then
      new.paid := case when tg_op = 'INSERT' then false else old.paid end;
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists protect_profiles on public.profiles;
create trigger protect_profiles before update on public.profiles for each row execute function public.protect_columns();
drop trigger if exists protect_portfolios on public.portfolios;
create trigger protect_portfolios before insert or update on public.portfolios for each row execute function public.protect_columns();
