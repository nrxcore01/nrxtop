-- Create timeout_transactions table
CREATE TABLE timeout_transactions (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_selection TEXT NOT NULL,
  amount_inr DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('timeout', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id for faster queries
CREATE INDEX idx_timeout_transactions_user_id ON timeout_transactions(user_id);

-- Create index on status for filtering
CREATE INDEX idx_timeout_transactions_status ON timeout_transactions(status);

-- Enable RLS
ALTER TABLE timeout_transactions ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own transactions
CREATE POLICY "Users can view their own timeout transactions" ON timeout_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Policy for admin to manage all transactions
CREATE POLICY "Admin can manage all timeout transactions" ON timeout_transactions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_data
      WHERE user_data.user_id = auth.uid()
      AND user_data.role = 'admin'
    )
  );