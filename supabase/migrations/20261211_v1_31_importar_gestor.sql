-- V1.31 — Importar do Gestor + pausa por atraso.
-- 1) Tabela acesso_financeiro: situação de cada aluna vinda do Gestor Financeiro (atraso e pausa).
--    Só admin grava; a aluna só lê a própria linha. Fica fora de profiles de propósito,
--    porque a aluna pode editar o próprio perfil.
-- 2) Pausa (atraso > 30 dias): login continua, mas aulas, módulos, materiais, progresso e áudios ficam bloqueados.
--    Os programas continuam aparecendo na vitrine (como "pausado").
-- 3) Proteção: aluna não consegue mudar o próprio papel (role) pelo perfil.
-- Seguro para reexecução.

create table if not exists public.acesso_financeiro (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  pausado boolean not null default false,
  atraso_dias int not null default 0,
  pausado_desde timestamptz,
  origem text not null default 'gestor',          -- gestor | manual
  gestor_ref text,                                -- ex.: gestor-17 (id da cliente no Gestor)
  atualizado_em timestamptz not null default now()
);
alter table public.acesso_financeiro enable row level security;
drop policy if exists "acesso financeiro own read" on public.acesso_financeiro;
create policy "acesso financeiro own read" on public.acesso_financeiro for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "acesso financeiro admin all" on public.acesso_financeiro;
create policy "acesso financeiro admin all" on public.acesso_financeiro for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.acesso_pausado() returns boolean language sql stable security definer set search_path=public as $$
  select coalesce((select a.pausado from public.acesso_financeiro a where a.user_id = auth.uid()), false);
$$;
grant execute on function public.acesso_pausado() to authenticated;

-- Matrícula vigente, sem olhar a pausa (usada só para a vitrine continuar mostrando o programa).
create or replace function public.has_program_enrollment(p_program_id uuid) returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.enrollments e where e.user_id=auth.uid() and e.program_id=p_program_id
    and e.status in ('active','completed') and (e.expires_at is null or e.expires_at>now()));
$$;
grant execute on function public.has_program_enrollment(uuid) to authenticated;

-- Acesso ao conteúdo: matrícula vigente E sem pausa financeira. Todas as políticas de módulos, aulas,
-- materiais, progresso e agenda já usam esta função, então a pausa vale para todas de uma vez.
create or replace function public.has_active_program_access(p_program_id uuid) returns boolean language sql stable security definer set search_path=public as $$
  select public.has_program_enrollment(p_program_id) and not public.acesso_pausado();
$$;
grant execute on function public.has_active_program_access(uuid) to authenticated;

drop policy if exists "catalog programs read" on public.programs;
create policy "catalog programs read" on public.programs for select to authenticated
using (
  public.is_admin()
  or (status in ('published','coming_soon') and (catalog_visible = true or public.has_program_enrollment(id)))
);

-- Áudios: aluna pausada não lê.
drop policy if exists "audios read published" on public.audios;
create policy "audios read published" on public.audios for select to authenticated
  using (public.is_admin() or (status = 'published' and not public.acesso_pausado()));

-- Proteção do papel: só admin (ou o servidor com a chave de serviço) muda role.
create or replace function public.protege_role() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Somente a administração pode mudar o papel da conta.';
  end if;
  return new;
end; $$;
drop trigger if exists on_profile_protege_role on public.profiles;
create trigger on_profile_protege_role before update on public.profiles for each row execute procedure public.protege_role();

-- Conferência
select count(*) as linhas_acesso_financeiro from public.acesso_financeiro;
