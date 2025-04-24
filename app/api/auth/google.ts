// pages/api/auth/google.ts
import type { NextApiRequest, NextApiResponse } from 'next';

interface GoogleAuthParams {
  redirect_uri: string;
  client_id: string;
  access_type: string;
  response_type: string;
  prompt: string;
  scope: string;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
  
  const options: GoogleAuthParams = {
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    client_id: process.env.GOOGLE_CLIENT_ID!,
    access_type: 'offline',
    response_type: 'code',
    prompt: 'consent',
    scope: ['openid', 'profile', 'email'].join(' ')
  };

  const qs = new URLSearchParams(options as unknown as Record<string, string>);
  res.redirect(`${rootUrl}?${qs.toString()}`);
}
