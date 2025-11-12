-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create conversion_history table with user relationship
CREATE TABLE conversion_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  json_output TEXT NOT NULL,
  row_count INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for better performance
CREATE INDEX idx_conversion_history_user_created_at ON conversion_history(user_id, created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE conversion_history ENABLE ROW LEVEL SECURITY;

-- Create policies for user-specific data access
CREATE POLICY "Users can view their own conversion history" ON conversion_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own conversion history" ON conversion_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversion history" ON conversion_history
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own conversion history" ON conversion_history
  FOR DELETE USING (auth.uid() = user_id);

-- Optional: Create a function to automatically set user_id
CREATE OR REPLACE FUNCTION set_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Optional: Create a trigger to automatically set user_id
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT ON conversion_history
  FOR EACH ROW
  EXECUTE FUNCTION set_user_id();