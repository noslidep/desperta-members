-- V1.22 — Áudios diários (estilo podcast) dentro da área de membros.
-- Edilson sobe pelo painel (/admin/audios); todas as alunas ouvem em /audios e o mais recente aparece no Início.

create table if not exists public.audios (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  file_url text not null,              -- storage://audios/<caminho>
  duration_seconds int,
  published_on date not null default (now() at time zone 'America/Sao_Paulo')::date,
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);
create index if not exists audios_published_on_idx on public.audios (published_on desc);

alter table public.audios enable row level security;
drop policy if exists "audios read published" on public.audios;
create policy "audios read published" on public.audios for select to authenticated
  using (status = 'published' or public.is_admin());
drop policy if exists "audios admin all" on public.audios;
create policy "audios admin all" on public.audios for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Pasta privada: as alunas ouvem por link assinado gerado no servidor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audios', 'audios', false, 52428800,
  array['audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/m4a','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admin audios select" on storage.objects;
drop policy if exists "admin audios insert" on storage.objects;
drop policy if exists "admin audios update" on storage.objects;
drop policy if exists "admin audios delete" on storage.objects;
create policy "admin audios select" on storage.objects for select to authenticated using (bucket_id = 'audios' and public.is_admin());
create policy "admin audios insert" on storage.objects for insert to authenticated with check (bucket_id = 'audios' and public.is_admin());
create policy "admin audios update" on storage.objects for update to authenticated using (bucket_id = 'audios' and public.is_admin());
create policy "admin audios delete" on storage.objects for delete to authenticated using (bucket_id = 'audios' and public.is_admin());
