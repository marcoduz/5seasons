alter table public.pacotes
  add column if not exists moeda varchar(3) not null default 'BRL';