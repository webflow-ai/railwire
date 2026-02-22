-- ============================================================
-- MaX Network (powered by RailWire) — Supabase Setup
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ------------------------------------------------------------
-- 1. Customer Signups
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS railwire_signups (
  id                  BIGSERIAL PRIMARY KEY,
  reference_number    TEXT UNIQUE NOT NULL,
  first_name          TEXT NOT NULL,
  last_name           TEXT NOT NULL,
  mobile              TEXT NOT NULL,
  email               TEXT NOT NULL,
  flat_house          TEXT NOT NULL,
  street_area         TEXT NOT NULL,
  city                TEXT NOT NULL,
  pincode             TEXT NOT NULL,
  state               TEXT NOT NULL,
  install_date        DATE,
  plan                TEXT NOT NULL,
  plan_type           TEXT NOT NULL CHECK (plan_type IN ('home', 'business')),
  existing_isp        TEXT,
  referral            TEXT,
  company_name        TEXT,
  gst_number          TEXT,
  no_of_connections   TEXT,
  billing_preference  TEXT,
  submitted_at        TIMESTAMPTZ DEFAULT NOW(),
  status              TEXT DEFAULT 'pending'
                        CHECK (status IN ('pending','contacted','scheduled','installed','cancelled'))
);

ALTER TABLE railwire_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_insert_signups" ON railwire_signups
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "auth_read_signups" ON railwire_signups
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth_update_signups" ON railwire_signups
  FOR UPDATE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_signups_mobile  ON railwire_signups (mobile);
CREATE INDEX IF NOT EXISTS idx_signups_status  ON railwire_signups (status);
CREATE INDEX IF NOT EXISTS idx_signups_plan    ON railwire_signups (plan);


-- ------------------------------------------------------------
-- 2. Operator / Partner Leads
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS max_operator_leads (
  id                BIGSERIAL PRIMARY KEY,
  reference_number  TEXT UNIQUE NOT NULL,
  full_name         TEXT NOT NULL,
  mobile            TEXT NOT NULL,
  email             TEXT NOT NULL,
  business_name     TEXT NOT NULL,
  city              TEXT NOT NULL,
  business_type     TEXT,
  subscriber_base   TEXT,
  message           TEXT,
  submitted_at      TIMESTAMPTZ DEFAULT NOW(),
  status            TEXT DEFAULT 'new'
                      CHECK (status IN ('new','contacted','on_boarded','rejected'))
);

ALTER TABLE max_operator_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_insert_operators" ON max_operator_leads
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "auth_read_operators" ON max_operator_leads
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth_update_operators" ON max_operator_leads
  FOR UPDATE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_operators_city    ON max_operator_leads (city);
CREATE INDEX IF NOT EXISTS idx_operators_status  ON max_operator_leads (status);
