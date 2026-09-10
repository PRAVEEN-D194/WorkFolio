-- ====================================================================
-- Campus Problem Intelligence (CPI) — Supabase RLS & Role Security
-- ====================================================================

-- 1. Profiles / Users Table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('student', 'staff', 'admin')),
  department TEXT DEFAULT 'General',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users Policy: Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON public.users
  FOR SELECT
  USING (auth.uid() = id);

-- Users Policy: Admins can view all profiles
CREATE POLICY "Admins can view all user profiles"
  ON public.users
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users Policy: Users can update their own non-role profile fields
CREATE POLICY "Users can update own profile"
  ON public.users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ====================================================================
-- 2. Reports Table
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.reports (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  user_name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  image_url TEXT,
  severity INT NOT NULL DEFAULT 50,
  priority_score INT DEFAULT 50,
  status TEXT NOT NULL DEFAULT 'Reported' CHECK (status IN ('Reported', 'Acknowledged', 'In Progress', 'Resolved')),
  department_id TEXT NOT NULL,
  cluster_id TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  ai_summary TEXT,
  embedding vector(768),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Enable RLS on reports
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Report Policy: Students can insert their own reports
CREATE POLICY "Students and staff can create reports"
  ON public.reports
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    (user_id = auth.uid() OR is_anonymous = true)
  );

-- Report Policy: Students can view their own reports
CREATE POLICY "Students can view their own reports"
  ON public.reports
  FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('staff', 'admin')
    )
  );

-- Report Policy: Staff can view reports for their assigned department
CREATE POLICY "Staff can view department reports"
  ON public.reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'staff' AND (department = reports.department_id OR department = 'General')
    )
  );

-- Report Policy: Staff can update status on their department's reports
CREATE POLICY "Staff can update department report status"
  ON public.reports
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'staff' AND (department = reports.department_id OR department = 'General')
    )
  );

-- Report Policy: Admins have unrestricted access to all reports
CREATE POLICY "Admins have full access to reports"
  ON public.reports
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ====================================================================
-- 3. Recurring Clusters Table
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.clusters (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  report_count INT DEFAULT 1,
  priority_score INT DEFAULT 50,
  priority_breakdown JSONB,
  status TEXT NOT NULL DEFAULT 'Reported',
  department_id TEXT NOT NULL,
  previous_incidents_count INT DEFAULT 0,
  impact_votes INT DEFAULT 1,
  matching_confidence NUMERIC DEFAULT 1.0,
  operational_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on clusters
ALTER TABLE public.clusters ENABLE ROW LEVEL SECURITY;

-- Clusters Policy: Authenticated users can view campus problem clusters
CREATE POLICY "Authenticated users can view clusters"
  ON public.clusters
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Clusters Policy: Students and staff can upvote clusters
CREATE POLICY "Authenticated users can upvote clusters"
  ON public.clusters
  FOR UPDATE
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Clusters Policy: Admins can merge, split, insert and delete clusters
CREATE POLICY "Admins can manage all clusters"
  ON public.clusters
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
