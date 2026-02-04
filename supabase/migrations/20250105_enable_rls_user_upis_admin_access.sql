-- Enable RLS on user_upis table
ALTER TABLE public.user_upis ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own UPIs" ON public.user_upis;
DROP POLICY IF EXISTS "Users can insert their own UPIs" ON public.user_upis;
DROP POLICY IF EXISTS "Users can update their own UPIs" ON public.user_upis;
DROP POLICY IF EXISTS "Users can delete their own UPIs" ON public.user_upis;
DROP POLICY IF EXISTS "Admins can manage all UPIs" ON public.user_upis;

-- Create policy for users to view their own UPIs
CREATE POLICY "Users can view their own UPIs"
ON public.user_upis
FOR SELECT
USING (auth.uid() = user_id);

-- Create policy for users to insert their own UPIs
CREATE POLICY "Users can insert their own UPIs"
ON public.user_upis
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create policy for users to update their own UPIs
CREATE POLICY "Users can update their own UPIs"
ON public.user_upis
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create policy for users to delete their own UPIs
CREATE POLICY "Users can delete their own UPIs"
ON public.user_upis
FOR DELETE
USING (auth.uid() = user_id);

-- Create policy for admins to have full access to all UPIs
CREATE POLICY "Admins can manage all UPIs"
ON public.user_upis
FOR ALL
USING (public.is_admin(auth.uid()));

-- Add comment for documentation
COMMENT ON TABLE public.user_upis IS 'User UPI accounts with RLS policies for user and admin access';
