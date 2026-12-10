-- V1.19 Mentoria em Grupo · Gravações: 6 encontros gravados da plataforma antiga (dez/2025–ago/2026), YouTube não listado.
-- Liberada para TODAS as alunas (auto_enroll, como as Aulas de Impulso). Fora: "Funil de Vendas" (CxObwPzxzac, indisponível no YouTube),
-- "Mentoria Individual - Aula 01" (sessão de uma cliente), duplicatas das Aulas de Impulso e a Semana 01 da Sala de Comando.
-- Seguro para reexecução.

insert into public.programs(slug,title,subtitle,description,cover_url,status,content_type,catalog_visible,auto_enroll,position,updated_at)
values('mentoria-em-grupo','Mentoria em Grupo','Gravações dos encontros 2025–2026',
$q$Os encontros da mentoria em grupo, gravados do começo ao fim. Assista no seu tempo, pause, anote e volte quando precisar.$q$,
'/mentoria-em-grupo.jpg','published','mentoring',true,true,
(select coalesce(max(position),0)+1 from public.programs),now())
on conflict(slug) do update set title=excluded.title,subtitle=excluded.subtitle,description=excluded.description,cover_url=excluded.cover_url,status='published',content_type='mentoring',catalog_visible=true,auto_enroll=true,updated_at=now();

create temp table mg(lp int, lt text, vid text, dur int);
insert into mg values
(1,$q$Aula inicial$q$,'BJFZMzECyV8',9498),
(2,$q$Funil de vendas: modelo de negócio$q$,'V-wNAlbHWnw',7633),
(3,$q$Aula completa$q$,'8QlqQU94FGA',7307),
(4,$q$Rotina que gera resultados$q$,'UmH4ZIP_bwc',6805),
(5,$q$Venda por relacionamento$q$,'vmj595KvLsk',6612),
(6,$q$A régua para o seu crescimento$q$,'q81e_g9WMUA',8428);

do $$ declare pid uuid; mid uuid; begin
 select id into pid from public.programs where slug='mentoria-em-grupo';
 delete from public.modules where program_id=pid;
 insert into public.modules(program_id,title,position,status) values(pid,$q$Encontros gravados$q$,1,'published') returning id into mid;
 insert into public.lessons(program_id,module_id,title,position,duration_seconds,video_provider,video_url,status)
  select pid,mid,lt,lp,dur,'youtube','https://www.youtube.com/embed/'||vid,'published' from mg;
 insert into public.enrollments(user_id,program_id,status,source)
  select p.id,pid,'active','bonus' from public.profiles p where p.role='student'
  on conflict(user_id,program_id) do nothing;
end $$;

select m.title, count(l.*) aulas, (select count(*) from public.enrollments e where e.program_id=m.program_id) matriculas
from public.modules m join public.lessons l on l.module_id=m.id join public.programs p on p.id=m.program_id
where p.slug='mentoria-em-grupo' group by 1,m.program_id;
