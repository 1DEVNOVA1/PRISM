DROP VIEW IF EXISTS public.evaluations_public;
DROP VIEW IF EXISTS public.evaluation_variants_public;

-- Ensure no anon access remains on the base evaluation tables
DROP POLICY IF EXISTS "evaluations_anon_read_complete" ON public.evaluations;
DROP POLICY IF EXISTS "variants_anon_read_complete" ON public.evaluation_variants;
REVOKE SELECT ON public.evaluations FROM anon;
REVOKE SELECT ON public.evaluation_variants FROM anon;