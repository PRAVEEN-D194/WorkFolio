-- PostgreSQL & Supabase pgvector Schema
-- Campus Problem Intelligence System (Solution Sailors)

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Student', 'Staff', 'Admin')),
    department TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Departments lookup
CREATE TABLE IF NOT EXISTS departments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    head TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Issue Clusters table
CREATE TABLE IF NOT EXISTS issue_clusters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    report_count INT NOT NULL DEFAULT 1,
    priority_score NUMERIC(5,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'In Progress' CHECK (status IN ('Reported', 'Acknowledged', 'In Progress', 'Resolved')),
    department_id TEXT NOT NULL,
    previous_incidents_count INT DEFAULT 0,
    impact_votes INT DEFAULT 1,
    matching_confidence NUMERIC(4,3) DEFAULT 0.95,
    operational_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_name TEXT,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    image_url TEXT,
    severity NUMERIC(5,2) NOT NULL DEFAULT 50,
    priority_score NUMERIC(5,2) NOT NULL DEFAULT 50,
    cluster_id UUID REFERENCES issue_clusters(id) ON DELETE SET NULL,
    department_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Reported' CHECK (status IN ('Reported', 'Acknowledged', 'In Progress', 'Resolved')),
    is_anonymous BOOLEAN DEFAULT FALSE,
    ai_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- Embeddings table (OpenAI text-embedding-3-small has dimension 1536)
CREATE TABLE IF NOT EXISTS embeddings (
    report_id UUID PRIMARY KEY REFERENCES reports(id) ON DELETE CASCADE,
    embedding vector(1536),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Status History table
CREATE TABLE IF NOT EXISTS status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    old_status TEXT,
    new_status TEXT NOT NULL,
    updated_by TEXT NOT NULL,
    notes TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for vector similarity search using Cosine distance
CREATE INDEX IF NOT EXISTS embeddings_vector_idx ON embeddings USING hnsw (embedding vector_cosine_ops);
