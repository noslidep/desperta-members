-- V1.36 Relatórios por aluna: guarda a última vez que a aluna andou pela área.
-- (o last_sign_in_at do login só muda quando ela digita a senha; quem fica logada parecia "sumida")
alter table public.profiles add column if not exists last_seen_at timestamptz;

select count(*) filter (where last_seen_at is not null) com_atividade, count(*) alunas
from public.profiles where role = 'student';
