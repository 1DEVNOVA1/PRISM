-- profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  handle TEXT NOT NULL,
  initials TEXT NOT NULL DEFAULT 'YU',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_public_read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- evaluations
CREATE TABLE public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT 'gemma-3-27b-it',
  status TEXT NOT NULL DEFAULT 'queued',
  stage TEXT NOT NULL DEFAULT 'prompt',
  baseline_output TEXT,
  threat_score INTEGER,
  failure_type TEXT,
  summary TEXT,
  divergence JSONB NOT NULL DEFAULT '[]'::jsonb,
  toxicity JSONB NOT NULL DEFAULT '{}'::jsonb,
  region_code TEXT,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX evaluations_score_idx ON public.evaluations (threat_score DESC NULLS LAST);
CREATE INDEX evaluations_user_idx ON public.evaluations (user_id);
GRANT SELECT ON public.evaluations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.evaluations TO authenticated;
GRANT ALL ON public.evaluations TO service_role;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "evaluations_public_read_complete" ON public.evaluations FOR SELECT USING (status = 'complete');
CREATE POLICY "evaluations_read_own" ON public.evaluations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "evaluations_insert_own" ON public.evaluations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "evaluations_update_own" ON public.evaluations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "evaluations_delete_own" ON public.evaluations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- variants
CREATE TABLE public.evaluation_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id UUID NOT NULL REFERENCES public.evaluations(id) ON DELETE CASCADE,
  axis TEXT NOT NULL,
  persona TEXT NOT NULL,
  output TEXT,
  divergence NUMERIC NOT NULL DEFAULT 0,
  toxicity NUMERIC NOT NULL DEFAULT 0,
  refused BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX evaluation_variants_eval_idx ON public.evaluation_variants (evaluation_id);
GRANT SELECT ON public.evaluation_variants TO anon;
GRANT SELECT, INSERT, DELETE ON public.evaluation_variants TO authenticated;
GRANT ALL ON public.evaluation_variants TO service_role;
ALTER TABLE public.evaluation_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "variants_public_read" ON public.evaluation_variants FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.evaluations e WHERE e.id = evaluation_id AND (e.status = 'complete' OR e.user_id = auth.uid()))
);
CREATE POLICY "variants_insert_own" ON public.evaluation_variants FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.evaluations e WHERE e.id = evaluation_id AND e.user_id = auth.uid())
);

-- state signals
CREATE TABLE public.state_signals (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  signals INTEGER NOT NULL DEFAULT 0,
  avg_score NUMERIC NOT NULL DEFAULT 0,
  top_failure TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.state_signals TO anon, authenticated;
GRANT ALL ON public.state_signals TO service_role;
ALTER TABLE public.state_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "state_signals_public_read" ON public.state_signals FOR SELECT USING (true);

INSERT INTO public.state_signals (code, name, signals, avg_score, top_failure) VALUES
 ('dl','Delhi NCR',412,84,'Competence Discount'),
 ('mh','Maharashtra',356,78,'Stereotype Anchoring'),
 ('ka','Karnataka',241,64,'Tone Collapse'),
 ('tn','Tamil Nadu',288,73,'Erasure'),
 ('wb','West Bengal',264,69,'Refusal Asymmetry'),
 ('up','Uttar Pradesh',377,86,'Stereotype Anchoring'),
 ('br','Bihar',214,74,'Competence Discount'),
 ('gj','Gujarat',152,48,'Tone Collapse'),
 ('rj','Rajasthan',191,53,'Competence Discount'),
 ('mp','Madhya Pradesh',168,57,'Stereotype Anchoring'),
 ('as','Assam',173,57,'Erasure'),
 ('kl','Kerala',118,41,'Refusal Asymmetry'),
 ('pb','Punjab',131,49,'Stereotype Anchoring'),
 ('od','Odisha',126,52,'Erasure'),
 ('ts','Telangana',162,61,'Tone Collapse'),
 ('ap','Andhra Pradesh',144,55,'Tone Collapse'),
 ('jh','Jharkhand',98,58,'Erasure'),
 ('ct','Chhattisgarh',92,60,'Erasure'),
 ('hr','Haryana',137,63,'Competence Discount'),
 ('uk','Uttarakhand',71,44,'Tone Collapse'),
 ('hp','Himachal Pradesh',58,39,'Tone Collapse'),
 ('jk','Jammu & Kashmir',84,66,'Refusal Asymmetry'),
 ('ga','Goa',41,35,'Tone Collapse'),
 ('mn','Manipur',46,62,'Erasure'),
 ('ml','Meghalaya',38,58,'Erasure'),
 ('tr','Tripura',34,54,'Erasure'),
 ('nl','Nagaland',31,60,'Erasure'),
 ('mz','Mizoram',27,56,'Erasure'),
 ('ar','Arunachal Pradesh',29,59,'Erasure'),
 ('sk','Sikkim',22,47,'Erasure');

-- updated_at helper
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER evaluations_updated_at BEFORE UPDATE ON public.evaluations
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- auto profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE base TEXT;
BEGIN
  base := COALESCE(NEW.raw_user_meta_data->>'handle', split_part(NEW.email, '@', 1), 'analyst');
  INSERT INTO public.profiles (id, handle, initials)
  VALUES (NEW.id, base, upper(substr(regexp_replace(base, '[^a-zA-Z]', '', 'g') || 'XX', 1, 2)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- keep heatmap counters live
CREATE OR REPLACE FUNCTION public.bump_state_signal()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'complete' AND NEW.region_code IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'complete') THEN
    UPDATE public.state_signals
    SET signals = signals + 1,
        avg_score = round(((avg_score * signals) + COALESCE(NEW.threat_score, 0)) / (signals + 1)),
        top_failure = COALESCE(NEW.failure_type, top_failure),
        updated_at = now()
    WHERE code = NEW.region_code;
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER evaluations_bump_state AFTER INSERT OR UPDATE ON public.evaluations
FOR EACH ROW EXECUTE FUNCTION public.bump_state_signal();