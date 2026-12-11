-- V1.29 — Áudio do dia com IA: tarefas do dia + transcrição, e as caixinhas que cada aluna marca.
alter table public.audios add column if not exists tasks jsonb not null default '[]'::jsonb;
alter table public.audios add column if not exists transcript text;

create table if not exists public.audio_task_checks (
  user_id uuid not null references auth.users(id) on delete cascade,
  audio_id uuid not null references public.audios(id) on delete cascade,
  task_index smallint not null check (task_index between 0 and 9),
  created_at timestamptz not null default now(),
  primary key (user_id, audio_id, task_index)
);
alter table public.audio_task_checks enable row level security;
drop policy if exists "audio checks own select" on public.audio_task_checks;
drop policy if exists "audio checks own insert" on public.audio_task_checks;
drop policy if exists "audio checks own delete" on public.audio_task_checks;
create policy "audio checks own select" on public.audio_task_checks for select to authenticated using (user_id = auth.uid());
create policy "audio checks own insert" on public.audio_task_checks for insert to authenticated with check (user_id = auth.uid());
create policy "audio checks own delete" on public.audio_task_checks for delete to authenticated using (user_id = auth.uid());
