-- Create analyses table
CREATE TABLE IF NOT EXISTS analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  score INTEGER NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  categories JSONB NOT NULL,
  ai_motivation JSONB NOT NULL,
  action_plan JSONB NOT NULL,
  answers JSONB NOT NULL,
  contract_data JSONB,
  is_paid BOOLEAN DEFAULT FALSE,
  paid_at TIMESTAMP WITH TIME ZONE,
  payment_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_analyses_email ON analyses(email);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);

-- Create index on is_paid for filtering
CREATE INDEX IF NOT EXISTS idx_analyses_is_paid ON analyses(is_paid);

-- Enable Row Level Security
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- Create policy: anyone can insert (no auth required for MVP)
CREATE POLICY "Anyone can insert analyses"
  ON analyses
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create policy: anyone can read their own analysis by ID
CREATE POLICY "Anyone can read analysis by ID"
  ON analyses
  FOR SELECT
  TO anon
  USING (true);

-- Create policy: service role can update
CREATE POLICY "Service role can update analyses"
  ON analyses
  FOR UPDATE
  TO service_role
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at
CREATE TRIGGER update_analyses_updated_at
BEFORE UPDATE ON analyses
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

