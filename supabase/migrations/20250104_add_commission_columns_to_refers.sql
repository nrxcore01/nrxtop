-- Add today_commission and yesterday_commission columns to refers table
ALTER TABLE public.refers
ADD COLUMN today_commission NUMERIC(10,2) NOT NULL DEFAULT 0.00,
ADD COLUMN yesterday_commission NUMERIC(10,2) NOT NULL DEFAULT 0.00;

-- Update existing records to have default values
UPDATE public.refers
SET today_commission = 0.00, yesterday_commission = 0.00
WHERE today_commission IS NULL OR yesterday_commission IS NULL;

-- Create a comment for documentation
COMMENT ON COLUMN public.refers.today_commission IS 'Commission earned today from referrals';
COMMENT ON COLUMN public.refers.yesterday_commission IS 'Commission earned yesterday from referrals';
