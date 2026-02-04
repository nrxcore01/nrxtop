-- Create a function to get all users with their team stats
CREATE OR REPLACE FUNCTION get_all_users_team_stats()
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  username TEXT,
  team_members INTEGER,
  total_earned NUMERIC,
  direct_referrals INTEGER,
  created_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    au.id as user_id,
    au.email::TEXT,
    COALESCE(ud.username, au.raw_user_meta_data->>'username', 'Unknown User') as username,
    COALESCE(ts.team_members, 0) as team_members,
    COALESCE(ts.total_earned, 0) as total_earned,
    COALESCE(ts.direct_referrals, 0) as direct_referrals,
    COALESCE(ts.created_at, au.created_at) as created_at
  FROM auth.users au
  LEFT JOIN public.user_data ud ON au.id = ud.user_id
  LEFT JOIN public.team_stats ts ON au.id = ts.user_id
  ORDER BY au.created_at DESC;
END;
$$;
