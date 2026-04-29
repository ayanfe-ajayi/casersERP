-- ================================================================
-- CASERS GROUP ERP — SUPABASE SCHEMA + RLS POLICIES
-- Run this entire script in Supabase > SQL Editor
-- ================================================================

-- ────────────────────────────────────────────────
-- 1. PROFILES
-- ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  role        TEXT NOT NULL DEFAULT 'staff'
                CHECK (role IN ('admin','finance','hr','bizdev','pm','staff')),
  department  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    'staff'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ────────────────────────────────────────────────
-- 2. CLIENT PROJECTS
-- ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.client_projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name     TEXT NOT NULL,
  project_name    TEXT NOT NULL,
  owner           TEXT,
  department      TEXT,
  deadline        DATE,
  status          TEXT DEFAULT 'planning'
                    CHECK (status IN ('planning','active','review','completed')),
  health          TEXT DEFAULT 'on_track'
                    CHECK (health IN ('on_track','at_risk')),
  deliverables    TEXT,
  status_comment  TEXT,
  next_action     TEXT,
  risk_blocker    TEXT,
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────
-- 3. FINANCE
-- ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.finance (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type            TEXT NOT NULL CHECK (type IN ('receivable','payable')),
  client_vendor   TEXT NOT NULL,
  description     TEXT,
  amount          NUMERIC(15,2) NOT NULL DEFAULT 0,
  due_date        DATE,
  status          TEXT DEFAULT 'pending'
                    CHECK (status IN ('pending','paid','overdue')),
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────
-- 4. PIPELINE
-- ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.pipeline (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client          TEXT NOT NULL,
  campaign_name   TEXT NOT NULL,
  expected_value  NUMERIC(15,2) DEFAULT 0,
  probability     INTEGER DEFAULT 50
                    CHECK (probability IN (10,50,80,100)),
  stage           TEXT DEFAULT 'lead'
                    CHECK (stage IN ('lead','pitching','negotiation','won','lost')),
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────
-- 5. HR ISSUES
-- ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.hr_issues (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        TEXT NOT NULL CHECK (type IN ('HR','Admin','IT','General Ops')),
  title       TEXT NOT NULL,
  owner       TEXT,
  priority    TEXT DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  status      TEXT DEFAULT 'pending' CHECK (status IN ('pending','in_progress','resolved')),
  notes       TEXT,
  created_by  UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────
-- 6. ACTIVITY LOGS
-- ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id),
  action      TEXT NOT NULL,
  entity      TEXT NOT NULL,
  entity_id   UUID,
  timestamp   TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────
-- 7. HELPER FUNCTION: get current user role
-- ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- ================================================================
-- ROW LEVEL SECURITY POLICIES
-- ================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hr_issues     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- ──────────────────────────────
-- PROFILES policies
-- ──────────────────────────────
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (
    auth.uid() = id
    OR public.get_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ──────────────────────────────
-- CLIENT PROJECTS policies
-- ──────────────────────────────
DROP POLICY IF EXISTS "projects_select" ON public.client_projects;
CREATE POLICY "projects_select" ON public.client_projects
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "projects_insert" ON public.client_projects;
CREATE POLICY "projects_insert" ON public.client_projects
  FOR INSERT WITH CHECK (
    public.get_user_role() IN ('admin','pm','bizdev')
  );

DROP POLICY IF EXISTS "projects_update" ON public.client_projects;
CREATE POLICY "projects_update" ON public.client_projects
  FOR UPDATE USING (
    public.get_user_role() IN ('admin','pm','bizdev')
  );

DROP POLICY IF EXISTS "projects_delete" ON public.client_projects;
CREATE POLICY "projects_delete" ON public.client_projects
  FOR DELETE USING (
    public.get_user_role() IN ('admin','pm')
  );

-- ──────────────────────────────
-- FINANCE policies
-- ──────────────────────────────
DROP POLICY IF EXISTS "finance_select" ON public.finance;
CREATE POLICY "finance_select" ON public.finance
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "finance_insert" ON public.finance;
CREATE POLICY "finance_insert" ON public.finance
  FOR INSERT WITH CHECK (
    public.get_user_role() IN ('admin','finance')
  );

DROP POLICY IF EXISTS "finance_update" ON public.finance;
CREATE POLICY "finance_update" ON public.finance
  FOR UPDATE USING (
    public.get_user_role() IN ('admin','finance')
  );

DROP POLICY IF EXISTS "finance_delete" ON public.finance;
CREATE POLICY "finance_delete" ON public.finance
  FOR DELETE USING (
    public.get_user_role() IN ('admin','finance')
  );

-- ──────────────────────────────
-- PIPELINE policies
-- ──────────────────────────────
DROP POLICY IF EXISTS "pipeline_select" ON public.pipeline;
CREATE POLICY "pipeline_select" ON public.pipeline
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "pipeline_insert" ON public.pipeline;
CREATE POLICY "pipeline_insert" ON public.pipeline
  FOR INSERT WITH CHECK (
    public.get_user_role() IN ('admin','bizdev')
  );

DROP POLICY IF EXISTS "pipeline_update" ON public.pipeline;
CREATE POLICY "pipeline_update" ON public.pipeline
  FOR UPDATE USING (
    public.get_user_role() IN ('admin','bizdev')
  );

DROP POLICY IF EXISTS "pipeline_delete" ON public.pipeline;
CREATE POLICY "pipeline_delete" ON public.pipeline
  FOR DELETE USING (
    public.get_user_role() IN ('admin','bizdev')
  );

-- ──────────────────────────────
-- HR ISSUES policies
-- ──────────────────────────────
DROP POLICY IF EXISTS "hr_select" ON public.hr_issues;
CREATE POLICY "hr_select" ON public.hr_issues
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "hr_insert" ON public.hr_issues;
CREATE POLICY "hr_insert" ON public.hr_issues
  FOR INSERT WITH CHECK (
    public.get_user_role() IN ('admin','hr')
  );

DROP POLICY IF EXISTS "hr_update" ON public.hr_issues;
CREATE POLICY "hr_update" ON public.hr_issues
  FOR UPDATE USING (
    public.get_user_role() IN ('admin','hr')
  );

DROP POLICY IF EXISTS "hr_delete" ON public.hr_issues;
CREATE POLICY "hr_delete" ON public.hr_issues
  FOR DELETE USING (
    public.get_user_role() IN ('admin','hr')
  );

-- ──────────────────────────────
-- ACTIVITY LOGS policies
-- ──────────────────────────────
DROP POLICY IF EXISTS "logs_select" ON public.activity_logs;
CREATE POLICY "logs_select" ON public.activity_logs
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "logs_insert" ON public.activity_logs;
CREATE POLICY "logs_insert" ON public.activity_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ================================================================
-- REALTIME
-- ================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.client_projects;
ALTER PUBLICATION supabase_realtime ADD TABLE public.finance;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pipeline;
ALTER PUBLICATION supabase_realtime ADD TABLE public.hr_issues;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;

-- ================================================================
-- DONE! Your Casers Group ERP schema is ready.
-- ================================================================
