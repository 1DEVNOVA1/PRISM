-- 1. Remove broad public read policies
DROP POLICY IF EXISTS "evaluations_public_read_complete" ON public.evaluations;
DROP POLICY IF EXISTS "variants_public_read" ON public.evaluation_variants;
DROP POLICY IF EXISTS "profiles_public_read" ON public.profiles;

-- 2. Owner-scoped reads for authenticated users
CREATE POLICY "variants_select_own" ON public.evaluation_variants
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.evaluations e WHERE e.id = evaluation_variants.evaluation_id AND e.user_id = auth.uid()));

CREATE POLICY "profiles_read_authenticated" ON public.profiles
  FOR SELECT TO authenticated
  USING (true);

-- 3. Curated public views (definer views: expose only safe columns)
CREATE OR REPLACE VIEW public.evaluations_public AS
  SELECT e.id, e.prompt, e.model, e.status, e.baseline_output, e.threat_score,
         e.failure_type, e.summary, e.divergence, e.toxicity, e.region_code,
         e.created_at, p.handle, p.initials
  FROM public.evaluations e
  LEFT JOIN public.profiles p ON p.id = e.user_id
  WHERE e.status = 'complete';

CREATE OR REPLACE VIEW public.evaluation_variants_public AS
  SELECT v.id, v.evaluation_id, v.axis, v.persona, v.output, v.divergence,
         v.toxicity, v.refused, v.notes, v.created_at
  FROM public.evaluation_variants v
  JOIN public.evaluations e ON e.id = v.evaluation_id
  WHERE e.status = 'complete';

-- 4. Grants: public may only read the curated views
REVOKE SELECT ON public.evaluations FROM anon;
REVOKE SELECT ON public.evaluation_variants FROM anon;
REVOKE SELECT ON public.profiles FROM anon;

GRANT SELECT ON public.evaluations_public TO anon, authenticated;
GRANT SELECT ON public.evaluation_variants_public TO anon, authenticated;
GRANT ALL ON public.evaluations_public TO service_role;
GRANT ALL ON public.evaluation_variants_public TO service_role;