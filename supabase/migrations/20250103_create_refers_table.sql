-- Create refers table to store referral data for all users
CREATE TABLE public.refers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  username TEXT NOT NULL,
  team_members INTEGER NOT NULL DEFAULT 0,
  earned NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.refers ENABLE ROW LEVEL SECURITY;

-- Create policies for refers table
CREATE POLICY "Users can view their own referral data"
  ON public.refers
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all referral data"
  ON public.refers
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Insert all existing users from user_data into refers table
INSERT INTO public.refers (user_id, username, team_members, earned)
SELECT
  user_id,
  username,
  0 as team_members,
  0.00 as earned
FROM public.user_data;

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_refers_updated_at
  BEFORE UPDATE ON public.refers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
