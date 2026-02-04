import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  console.log('Test function called!')
  
  return new Response(JSON.stringify({
    success: true,
    code: 'TEST1234',
    message: 'Test function working!'
  }), {
    headers: { 'Access-Control-Allow-Origin': '*' }
  })
})
