-- Add team stats for all existing users who don't have them
INSERT INTO public.team_stats (user_id, team_members, total_earned, direct_referrals)
SELECT
  u.id as user_id,
  0 as team_members,
  0.00 as total_earned,
  0 as direct_referrals
FROM auth.users u
LEFT JOIN public.team_stats ts ON u.id = ts.user_id
WHERE ts.user_id IS NULL;

-- Add team stats for users in user_data table who don't have them
INSERT INTO public.team_stats (user_id, team_members, total_earned, direct_referrals)
SELECT
  ud.user_id,
  0 as team_members,
  0.00 as total_earned,
  0 as direct_referrals
FROM public.user_data ud
LEFT JOIN public.team_stats ts ON ud.user_id = ts.user_id
WHERE ts.user_id IS NULL
ON CONFLICT (user_id) DO NOTHING;
