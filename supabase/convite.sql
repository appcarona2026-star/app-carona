-- CÓDIGO DE CONVITE: quem digita o código certo é aprovado automaticamente.
-- Precisa do seguranca.sql já executado. Rode tudo de uma vez: SQL Editor > New query > Run.

-- Guarda o código (uma linha só). Ninguém lê essa tabela pelo app.
create table if not exists config_convite (
  id int primary key default 1 check (id = 1),
  codigo text not null
);
alter table config_convite enable row level security;

-- Cria um código aleatório inicial. Você verá e poderá trocar na aba "Aprovar" do app.
insert into config_convite (codigo)
values ('CARONA-' || upper(substr(md5(random()::text), 1, 6)))
on conflict (id) do nothing;

-- Limite de tentativas erradas por conta
create table if not exists convite_tentativas (
  user_id uuid primary key references auth.users on delete cascade,
  qtd int not null default 0
);
alter table convite_tentativas enable row level security;

create or replace function public.usar_convite(codigo_digitado text) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  tentativas int;
  confere boolean;
begin
  if auth.uid() is null then
    raise exception 'Faça login primeiro';
  end if;

  insert into convite_tentativas (user_id, qtd) values (auth.uid(), 0)
  on conflict do nothing;
  select qtd into tentativas from convite_tentativas where user_id = auth.uid();
  if tentativas >= 10 then
    raise exception 'Muitas tentativas. Procure um responsável.';
  end if;

  select upper(trim(codigo_digitado)) = upper(trim(codigo)) into confere
  from config_convite where id = 1;

  if coalesce(confere, false) then
    update perfis set aprovado = true where id = auth.uid();
    if not found then
      raise exception 'Complete o cadastro antes de usar o código';
    end if;
    return true;
  end if;

  update convite_tentativas set qtd = qtd + 1 where user_id = auth.uid();
  return false;
end
$$;

create or replace function public.ver_convite() returns text
language sql stable security definer set search_path = public as $$
  select case when public.sou_admin() then (select codigo from config_convite where id = 1) end
$$;

create or replace function public.trocar_convite(novo text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.sou_admin() then
    raise exception 'Sem permissão';
  end if;
  if length(trim(novo)) < 8 then
    raise exception 'Use pelo menos 8 caracteres';
  end if;
  update config_convite set codigo = trim(novo) where id = 1;
  update convite_tentativas set qtd = 0;
end
$$;

revoke all on function public.usar_convite(text) from public;
revoke all on function public.ver_convite() from public;
revoke all on function public.trocar_convite(text) from public;
grant execute on function public.usar_convite(text) to authenticated;
grant execute on function public.ver_convite() to authenticated;
grant execute on function public.trocar_convite(text) to authenticated;
