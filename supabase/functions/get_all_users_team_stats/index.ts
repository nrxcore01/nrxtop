import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get all users from auth
    const { data: authUsers, error: authError } = await supabaseClient.auth.admin.listUsers()

    if (authError) {
      throw authError
    }

    // Get all team stats
    const { data: teamStats, error: teamError } = await supabaseClient
      .from('team_stats')
      .select('*')

    if (teamError) {
      throw teamError
    }

    // Get user data
    const { data: userData, error: userError } = await supabaseClient
      .from('user_data')
      .select('*')

    // Combine all data
    const allUsers = authUsers.users.map(user => {
      const teamStat = teamStats.find(ts => ts.user_id === user.id)
      const userInfo = userData.find(ud => ud.user_id === user.id)

      return {
        user_id: user.id,
        email: user.email,
        username: userInfo?.username || user.user_metadata?.username || 'Unknown User',
        team_members: teamStat?.team_members || 0,
        total_earned: teamStat?.total_earned || 0,
        direct_referrals: teamStat?.direct_referrals || 0,
        created_at: teamStat?.created_at || user.created_at
      }
    })

    return new Response(
      JSON.stringify({ users: allUsers }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})
