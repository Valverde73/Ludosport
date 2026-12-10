-- =========================================================================
-- LUDOSPORT ATLAS - MIGRACIÓN: TARJETAS ARBITRALES (BLANCA Y AMARILLA)
-- =========================================================================
-- Ejecutar en Supabase Dashboard > SQL Editor > New Query
-- 100% retrocompatible: los combates existentes mantienen tarjetas = NULL.
-- =========================================================================

ALTER TABLE public.matches
  ADD COLUMN IF NOT EXISTS tarjetas JSONB DEFAULT NULL;

COMMENT ON COLUMN public.matches.tarjetas IS
  'Tarjetas arbitrales del combate: {"alfa":{"blancas":0,"amarillas":0},"beta":{"blancas":0,"amarillas":0}}. NULL si no hubo tarjetas.';
