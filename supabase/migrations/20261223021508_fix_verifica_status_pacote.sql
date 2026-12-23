CREATE OR REPLACE FUNCTION public.verifica_status_pacote()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  -- 1. Se o número de vagas ocupadas atingir ou passar o total de vagas e estiver Ativo -> Esgotado
  IF COALESCE(NEW.vagas, 0) > 0
     AND COALESCE(NEW.vagas_ocupadas, 0) >= NEW.vagas
     AND NEW.status = 'Ativo' THEN
    NEW.status := 'Esgotado';

  -- 2. Só volta para Ativo automaticamente se o pacote estava Esgotado POR LOTAÇÃO
  --    e agora abriu vaga (ex: cancelamento de reserva ou aumento de vagas totais).
  --    Se foi marcado manualmente como Esgotado com vagas sobrando, respeita a escolha do admin.
  ELSIF TG_OP = 'UPDATE'
     AND OLD.status = 'Esgotado'
     AND NEW.status = 'Esgotado'
     AND COALESCE(OLD.vagas, 0) > 0
     AND COALESCE(OLD.vagas_ocupadas, 0) >= OLD.vagas
     AND COALESCE(NEW.vagas, 0) > 0
     AND COALESCE(NEW.vagas_ocupadas, 0) < NEW.vagas THEN
    NEW.status := 'Ativo';
  END IF;

  RETURN NEW;
END;
$function$;