// supabase/functions/send-email/index.ts
// Sends transactional email via SMTP (Nodemailer-compatible using fetch to a relay or direct SMTP)
// Uses Resend or SMTP2GO as the email relay in Deno Edge environment

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { to, subject, html } = await req.json()

  if (!to || !subject || !html) {
    return new Response(JSON.stringify({ error: 'Missing required fields: to, subject, html' }), { status: 400 })
  }

  // Using Resend API (drop-in Nodemailer alternative for edge environments)
  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  const smtpFrom     = Deno.env.get('EMAIL_FROM') ?? 'noreply@inkzomia.com'

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: smtpFrom, to, subject, html }),
  })

  const result = await response.json()

  if (!response.ok) {
    console.error('Email error:', result)
    return new Response(JSON.stringify({ error: result }), { status: 500 })
  }

  return new Response(JSON.stringify({ id: result.id }), { status: 200 })
})
