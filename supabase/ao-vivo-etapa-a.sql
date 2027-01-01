-- CARONAS AO VIVO - ETAPA A: o motorista fica disponível e aparece no mapa (posição APROXIMADA).
-- Não altera nenhuma tabela existente. Precisa do seguranca.sql e do solicitacoes.sql já executados.
-- Rode tudo de uma vez: SQL Editor > New query > Run.

-- 1. Dados públicos da sessão (só posição aproximada)
create table if not exists sessoes_ao_vivo (
  id uuid primary key default gen_random_uuid(),
  motorista_id uuid not null references perfis(id) on delete cascade,
  culto_id uuid not null references cultos(id) on delete cascade,
  vagas int not null check (vagas between 0 and 8),
  desvio_max_m int not null default 1000 check (desvio_max_m in (500, 1000, 2000)),
  status text not null default 'ativa' check (status in ('ativa', 'encerrada')),
  regiao_lat double precision,
  regiao_lng double precision,
  atualizado_em timestamptz not null default now(),
  iniciada_em timestamptz not null default now(),
  encerrada_em timestamptz
);

-- cada motorista só pode ter uma sessão ativa
create unique index if not exists sessoes_uma_ativa
  on sessoes_ao_vivo (motorista_id) where status = 'ativa';
create index if not exists sessoes_por_culto
  on sessoes_ao_vivo (culto_id) where status = 'ativa';

-- 2. Posição EXATA (privada). Não é lida por ninguém além do motorista.
create table if not exists sessoes_ao_vivo_privado (
  sessao_id uuid primary key references sessoes_ao_vivo(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  atualizado_em timestamptz not null default now()
);

alter table sessoes_ao_vivo enable row level security;
alter table sessoes_ao_vivo_privado enable row level security;

-- Quem vê a sessão: o próprio motorista, ou membros aprovados enquanto ela estiver
-- ativa, com vagas e atualizada nos últimos 2 minutos (evita "motorista fantasma").
drop policy if exists "ver sessoes ao vivo" on sessoes_ao_vivo;
create policy "ver sessoes ao vivo" on sessoes_ao_vivo for select to authenticated
  using (
    public.sou_aprovado()
    and (
      motorista_id = auth.uid()
      or (status = 'ativa' and vagas > 0 and atualizado_em > now() - interval '2 minutes')
    )
  );

drop policy if exists "ver minha posicao exata" on sessoes_ao_vivo_privado;
create policy "ver minha posicao exata" on sessoes_ao_vivo_privado for select to authenticated
  using (
    exists (select 1 from sessoes_ao_vivo s where s.id = sessao_id and s.motorista_id = auth.uid())
  );

-- ninguém escreve direto nas tabelas: tudo passa pelas funções abaixo
revoke insert, update, delete on sessoes_ao_vivo from authenticated;
revoke insert, update, delete on sessoes_ao_vivo_privado from authenticated;
grant select on sessoes_ao_vivo to authenticated;
grant select on sessoes_ao_vivo_privado to authenticated;

-- avisos em tempo real da lista pública (só traz a posição aproximada)
do $$
begin
  alter publication supabase_realtime add table sessoes_ao_vivo;
exception when duplicate_object then null;
end $$;

-- 3. Posição aproximada: centro de uma grade de 0,005 grau (cerca de 500 m)
create or replace function public.centro_da_grade(v double precision)
returns double precision
language sql immutable as $$
  select (floor(v / 0.005) + 0.5) * 0.005
$$;

-- 4. Iniciar a disponibilidade
create or replace function public.iniciar_sessao_ao_vivo(
  p_culto uuid, p_vagas int, p_desvio int, p_lat double precision, p_lng double precision
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  existente sessoes_ao_vivo%rowtype;
  nova uuid;
begin
  if auth.uid() is null or not public.sou_aprovado() then
    raise exception 'Acesso não autorizado';
  end if;
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'Localização inválida';
  end if;
  if p_vagas < 1 or p_vagas > 8 then
    raise exception 'Informe de 1 a 8 vagas';
  end if;
  if p_desvio not in (500, 1000, 2000) then
    raise exception 'Escolha 500 m, 1 km ou 2 km';
  end if;
  if not exists (
    select 1 from cultos
    where id = p_culto and data >= (now() at time zone 'America/Sao_Paulo')::date
  ) then
    raise exception 'Este culto não está mais disponível';
  end if;

  select * into existente from sessoes_ao_vivo
  where motorista_id = auth.uid() and status = 'ativa' for update;
  if found then
    if existente.atualizado_em > now() - interval '2 minutes' then
      raise exception 'Você já está disponível. Encerre a disponibilidade atual antes de iniciar outra';
    end if;
    update sessoes_ao_vivo set status = 'encerrada', encerrada_em = now() where id = existente.id;
    delete from sessoes_ao_vivo_privado where sessao_id = existente.id;
  end if;

  insert into sessoes_ao_vivo (motorista_id, culto_id, vagas, desvio_max_m, regiao_lat, regiao_lng)
  values (auth.uid(), p_culto, p_vagas, p_desvio, public.centro_da_grade(p_lat), public.centro_da_grade(p_lng))
  returning id into nova;

  insert into sessoes_ao_vivo_privado (sessao_id, latitude, longitude) values (nova, p_lat, p_lng);
  return nova;
end
$$;

-- 5. Atualizar a posição e/ou as vagas (só o dono da sessão)
create or replace function public.atualizar_sessao_ao_vivo(
  p_sessao uuid,
  p_lat double precision default null,
  p_lng double precision default null,
  p_vagas int default null
) returns void
language plpgsql security definer set search_path = public as $$
declare
  s sessoes_ao_vivo%rowtype;
begin
  select * into s from sessoes_ao_vivo where id = p_sessao for update;
  if not found or s.motorista_id <> auth.uid() then
    raise exception 'Sessão não encontrada';
  end if;
  if s.status <> 'ativa' then
    raise exception 'Esta disponibilidade já foi encerrada';
  end if;

  if p_vagas is not null then
    if p_vagas < 0 or p_vagas > 8 then
      raise exception 'Informe de 0 a 8 vagas';
    end if;
    update sessoes_ao_vivo set vagas = p_vagas where id = s.id;
  end if;

  if p_lat is not null and p_lng is not null then
    if p_lat not between -90 and 90 or p_lng not between -180 and 180 then
      raise exception 'Localização inválida';
    end if;
    update sessoes_ao_vivo_privado
      set latitude = p_lat, longitude = p_lng, atualizado_em = now()
      where sessao_id = s.id;
    update sessoes_ao_vivo
      set regiao_lat = public.centro_da_grade(p_lat),
          regiao_lng = public.centro_da_grade(p_lng),
          atualizado_em = now()
      where id = s.id;
  end if;
end
$$;

-- 6. Encerrar a disponibilidade (apaga a posição exata)
create or replace function public.encerrar_sessao_ao_vivo(p_sessao uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  s sessoes_ao_vivo%rowtype;
begin
  select * into s from sessoes_ao_vivo where id = p_sessao for update;
  if not found or s.motorista_id <> auth.uid() then
    raise exception 'Sessão não encontrada';
  end if;
  update sessoes_ao_vivo set status = 'encerrada', encerrada_em = now() where id = s.id;
  delete from sessoes_ao_vivo_privado where sessao_id = s.id;
end
$$;

revoke all on function public.iniciar_sessao_ao_vivo(uuid, int, int, double precision, double precision) from public;
revoke all on function public.atualizar_sessao_ao_vivo(uuid, double precision, double precision, int) from public;
revoke all on function public.encerrar_sessao_ao_vivo(uuid) from public;
grant execute on function public.iniciar_sessao_ao_vivo(uuid, int, int, double precision, double precision) to authenticated;
grant execute on function public.atualizar_sessao_ao_vivo(uuid, double precision, double precision, int) to authenticated;
grant execute on function public.encerrar_sessao_ao_vivo(uuid) to authenticated;
