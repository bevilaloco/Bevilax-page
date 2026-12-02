-- ============================================================================
-- BEVILAX — ESTRUTURA DE BANCO DE DADOS PARA VISITANTES ÚNICOS (SUPABASE)
-- ============================================================================
-- Execute este script no SQL Editor do seu projeto Supabase.
-- Ele cria a tabela com restrição de unicidade e funções RPC seguras para
-- que o site público (usando apenas a chave "anon") possa registrar e contar
-- visitantes únicos sem expor os registros nem usar "service_role".

-- 1. Tabela de visitantes únicos (identificador anônimo por navegador/dispositivo)
CREATE TABLE IF NOT EXISTS public.site_visitors (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visitor_id TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Ativa Row Level Security (RLS) e bloqueia leitura/escrita direta pela chave anon
ALTER TABLE public.site_visitors ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.site_visitors FROM anon, authenticated;

-- 3. Função segura para registrar o visitante (se ainda não existir) e retornar o total
CREATE OR REPLACE FUNCTION public.register_unique_visitor(p_visitor_id TEXT)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_count BIGINT;
BEGIN
  -- Validação básica do identificador anônimo
  IF p_visitor_id IS NULL OR LENGTH(TRIM(p_visitor_id)) < 8 OR LENGTH(p_visitor_id) > 128 THEN
    RAISE EXCEPTION 'Invalid visitor_id';
  END IF;

  -- Insere apenas se o visitor_id ainda não existir (unicidade garantida)
  INSERT INTO public.site_visitors (visitor_id)
  VALUES (TRIM(p_visitor_id))
  ON CONFLICT (visitor_id) DO NOTHING;

  -- Retorna o total global atualizado de visitantes únicos
  SELECT COUNT(*) INTO total_count FROM public.site_visitors;
  RETURN total_count;
END;
$$;

-- 4. Permite que visitantes públicos (anon) e autenticados executem apenas a função RPC
GRANT EXECUTE ON FUNCTION public.register_unique_visitor(TEXT) TO anon, authenticated;
