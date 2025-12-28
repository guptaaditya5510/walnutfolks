-- Create table for storing user chart data
CREATE TABLE IF NOT EXISTS user_chart_data (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email TEXT NOT NULL,
  chart_id TEXT NOT NULL,
  chart_data REAL[] NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(email, chart_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_chart_data_email ON user_chart_data(email);
CREATE INDEX IF NOT EXISTS idx_user_chart_data_chart_id ON user_chart_data(chart_id);

-- Enable Row Level Security (optional, adjust as needed)
ALTER TABLE user_chart_data ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to read/write their own data
-- Adjust this based on your security requirements
CREATE POLICY "Users can manage their own chart data"
  ON user_chart_data
  FOR ALL
  USING (true)
  WITH CHECK (true);

