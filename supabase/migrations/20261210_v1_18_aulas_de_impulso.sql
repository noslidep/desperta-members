-- V1.18 Aulas de Impulso: 6 aulas da plataforma antiga (WordPress/Tutor), vídeos no YouTube (não listado).
-- Liberadas para TODAS as alunas: as de hoje (matrícula em massa) e as novas (gatilho em profiles).
-- Seguro para reexecução.

alter table public.programs add column if not exists auto_enroll boolean not null default false;

insert into public.programs(slug,title,subtitle,description,cover_url,status,content_type,catalog_visible,auto_enroll,position,updated_at)
values('aulas-de-impulso','Aulas de Impulso','Metas, vendas e presença no digital',
$q$Encontros que a Vanessa fez ao vivo com as alunas, gravados para você assistir quando precisar de um empurrão. Metas, vendas e presença no digital, com direção e sem atalho.$q$,
'/aulas-de-impulso.jpg','published','training',true,true,
(select coalesce(max(position),0)+1 from public.programs),now())
on conflict(slug) do update set title=excluded.title,subtitle=excluded.subtitle,description=excluded.description,cover_url=excluded.cover_url,status='published',content_type='training',catalog_visible=true,auto_enroll=true,updated_at=now();

create temp table imp(mp int, mt text, lp int, lt text, vid text, dur int);
insert into imp values
(1,$q$Metas e planejamento$q$,1,$q$Workshop Planejamento & Metas 2026$q$,'oqDTF01Dnlw',8985),
(1,$q$Metas e planejamento$q$,2,$q$Workshop Metas e Objetivos$q$,'hU7o3L9kTy4',7339),
(1,$q$Metas e planejamento$q$,3,$q$Planejamentos & Metas$q$,'ZrmSNn9dapg',4629),
(2,$q$Vendas$q$,1,$q$Conexão que Vende: o funil que sustenta vendas todos os dias$q$,'yWelR5-EXEM',3056),
(2,$q$Vendas$q$,2,$q$Desperte e Venda$q$,'nMG5Um_O0wI',6853),
(3,$q$Presença digital$q$,1,$q$Presença no Digital com Propósito$q$,'vv_qksmM-os',5676);

do $$ declare pid uuid; mid uuid; r record; begin
 select id into pid from public.programs where slug='aulas-de-impulso';
 delete from public.modules where program_id=pid;
 for r in select distinct mp, mt from imp order by mp loop
  insert into public.modules(program_id,title,position,status) values(pid,r.mt,r.mp,'published') returning id into mid;
  insert into public.lessons(program_id,module_id,title,position,duration_seconds,video_provider,video_url,status)
   select pid,mid,lt,lp,dur,'youtube','https://www.youtube.com/embed/'||vid,'published' from imp where mp=r.mp;
 end loop;
 -- alunas de hoje
 insert into public.enrollments(user_id,program_id,status,source)
  select p.id,pid,'active','bonus' from public.profiles p where p.role='student'
  on conflict(user_id,program_id) do nothing;
end $$;

-- alunas novas: ao criar o perfil, recebe todos os programas com auto_enroll
create or replace function public.auto_enroll_new_profile() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.role='student' then
  insert into public.enrollments(user_id,program_id,status,source)
   select new.id,pr.id,'active','bonus' from public.programs pr where pr.auto_enroll
   on conflict(user_id,program_id) do nothing;
 end if;
 return new;
end; $$;
drop trigger if exists on_profile_auto_enroll on public.profiles;
create trigger on_profile_auto_enroll after insert on public.profiles for each row execute procedure public.auto_enroll_new_profile();

select m.position, m.title, count(l.*) aulas, (select count(*) from public.enrollments e where e.program_id=m.program_id) matriculas
from public.modules m join public.lessons l on l.module_id=m.id join public.programs p on p.id=m.program_id
where p.slug='aulas-de-impulso' group by 1,2,m.program_id order by 1;
