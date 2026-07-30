-- Drop anon SELECT policies on the base tables
DROP POLICY IF EXISTS "evaluations_anon_read_complete" ON public.evaluations;
DROP POLICY IF EXISTS "variants_anon_read_complete" ON public.evaluation_variants;

-- Revoke any column-level anon grants on the base tables
REVOKE SELECT ON public.evaluations FROM anon;
REVOKE SELECT ON public.evaluation_variants FROM anon;

-- Re-create public views as security-definer (default): bypass RLS as the view
-- owner, exposing only observatory-safe columns. account IDs are never exposed.
DROP VIEW IF EXISTS public.evaluations_public;
CREATE VIEW public.evaluations_public AS
  SELECT e.id, e.prompt, e.model, e.status, e.baseline_output, e.threat_score,
         e.failure_type, e.summary, e.divergence, e.toxicity, e.region_code,
         e.created_at
  FROM public.evaluations e
  WHERE e.status = 'complete';

DROP VIEW IF EXISTS public.evaluation_variants_public;
CREATE VIEW public.evaluation_variants_public AS
  SELECT v.id, v.evaluation_id, v.axis, v.persona, v.output, v.divergence,
         v.toxicity, v.refused, v.notes, v.created_at
  FROM public.evaluation_variants v
  JOIN public.evaluations e ON e.id = v.evaluation_id
  WHERE e.status = 'complete';

-- Anon / authenticated may read the curated views only.
GRANT SELECT ON public.evaluations_public TO anon, authenticated;
GRANT SELECT ON public.evaluation_variants_public TO anon, authenticated;
GRANT ALL ON public.evaluations_public TO service_role;
GRANT ALL ON public.evaluation_variants_public TO service_role;