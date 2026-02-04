-- Add upi_account_id column to withdrawals table
ALTER TABLE public.withdrawals ADD COLUMN IF NOT EXISTS upi_account_id BIGINT REFERENCES user_upis(id);

-- Add fund_rate column if it doesn't exist (fund_type already exists)
ALTER TABLE public.withdrawals ADD COLUMN IF NOT EXISTS fund_rate NUMERIC(10, 2);

-- Make bank_account_id nullable since UPI withdrawals won't use it
ALTER TABLE public.withdrawals ALTER COLUMN bank_account_id DROP NOT NULL;

-- Update RLS policies if needed (upi_account_id should be accessible for UPI withdrawals)
DROP POLICY IF EXISTS "Users can view withdrawals with their UPI accounts" ON public.withdrawals;
CREATE POLICY "Users can view withdrawals with their UPI accounts"
ON public.withdrawals
FOR SELECT
USING (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM user_upis
    WHERE user_upis.id = withdrawals.upi_account_id
    AND user_upis.user_id = auth.uid()
  )
);