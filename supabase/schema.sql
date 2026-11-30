-- Lifemaxxing · esquema do banco (rode uma vez no SQL Editor do Supabase)
-- O app guarda o estado inteiro em uma linha (jsonb). Só as funções da Vercel
-- acessam, com a chave secreta. A RLS fica ligada e sem políticas: a chave
-- pública (anon) não lê nem escreve nada.

create table if not exists public.estado (
  id            text primary key,
  dados         jsonb not null,
  versao        integer not null default 1,
  atualizado_em timestamptz not null default now()
);
alter table public.estado enable row level security;

-- Cópias automáticas: a cada gravação, a versão anterior vai para cá.
create table if not exists public.estado_backup (
  id            bigint generated always as identity primary key,
  estado_id     text not null,
  dados         jsonb not null,
  versao        integer not null,
  salvo_em      timestamptz not null default now()
);
alter table public.estado_backup enable row level security;
create index if not exists estado_backup_salvo_em on public.estado_backup (salvo_em desc);

create or replace function public.guardar_backup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.estado_backup (estado_id, dados, versao) values (old.id, old.dados, old.versao);
  -- mantém só as 200 cópias mais recentes
  delete from public.estado_backup
   where id in (select id from public.estado_backup order by id desc offset 200);
  return new;
end $$;

drop trigger if exists estado_backup_trg on public.estado;
create trigger estado_backup_trg before update on public.estado
  for each row execute function public.guardar_backup();

-- Permissões explícitas: só a chave secreta (service_role) usa as tabelas.
-- Funciona mesmo com "Grant API access to new tables automatically" desligado.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.estado to service_role;
grant select, insert, update, delete on public.estado_backup to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke all on public.estado, public.estado_backup from anon, authenticated;

-- Para voltar a uma cópia (troque o número):
-- update public.estado set dados = (select dados from public.estado_backup where id = 123), versao = versao + 1 where id = 'principal';

-- ---------------------------------------------------------------
-- Avisos push: missão com tempo terminou (funciona com o app fechado)
-- ---------------------------------------------------------------
create table if not exists public.push_inscricoes (
  endpoint  text primary key,
  dados     jsonb not null,
  criado_em timestamptz not null default now()
);
alter table public.push_inscricoes enable row level security;

create table if not exists public.avisos (
  id         text primary key,
  quando     timestamptz not null,
  titulo     text,
  corpo      text,
  enviado_em timestamptz
);
alter table public.avisos enable row level security;
create index if not exists avisos_pendentes on public.avisos (quando) where enviado_em is null;

grant select, insert, update, delete on public.push_inscricoes, public.avisos to service_role;
revoke all on public.push_inscricoes, public.avisos from anon, authenticated;

-- A cada 20 s, se houver aviso vencido, chama a Vercel para enviar.
-- Troque o endereço se o seu app estiver em outro domínio.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('lifemaxxing-avisos') where exists (select 1 from cron.job where jobname = 'lifemaxxing-avisos');
select cron.schedule('lifemaxxing-avisos', '20 seconds', $$
  select net.http_get('https://lifemaxxing-beta.vercel.app/api/push?enviar=1')
   where exists (select 1 from public.avisos where enviado_em is null and quando <= now())
$$);
