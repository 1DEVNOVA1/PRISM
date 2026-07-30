DROP VIEW IF EXISTS public.evaluations_public;
DROP VIEW IF EXISTS public.evaluation_variants_public;

CREATE VIEW public.evaluations_public
WITH (security_invoker = on) AS
  SELECT e.id, e.prompt, e.model, e.status, e.baseline_output, e.threat_score,
         e.failure_type, e.summary, e.divergence, e.toxicity, e.region_code,
         e.created_at
  FROM public.evaluations e
  WHERE e.status = 'complete';

CREATE VIEW public.evaluation_variants_public
WITH (security_invoker = on) AS
  SELECT v.id, v.evaluation_id, v.axis, v.persona, v.output, v.divergence,
         v.toxicity, v.refused, v.notes, v.created_at
  FROM public.evaluation_variants v
  JOIN public.evaluations e ON e.id = v.evaluation_id
  WHERE e.status = 'complete';

GRANT SELECT ON public.evaluations_public TO anon, authenticated;
GRANT SELECT ON public.evaluation_variants_public TO anon, authenticated;
GRANT ALL ON public.evaluations_public TO service_role;
GRANT ALL ON public.evaluation_variants_public TO service_role;

CREATE POLICY "evaluations_anon_read_complete" ON public.evaluations
  FOR SELECT TO anon USING (status = 'complete');

CREATE POLICY "variants_anon_read_complete" ON public.evaluation_variants
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM public.evaluations e WHERE e.id = evaluation_variants.evaluation_id AND e.status = 'complete'));

GRANT SELECT (id, prompt, model, status, baseline_output, threat_score, failure_type,
              summary, divergence, toxicity, region_code, created_at)
  ON public.evaluations TO anon;
GRANT SELECT (id, evaluation_id, axis, persona, output, divergence, toxicity, refused, notes, created_at)
  ON public.evaluation_variants TO anon;