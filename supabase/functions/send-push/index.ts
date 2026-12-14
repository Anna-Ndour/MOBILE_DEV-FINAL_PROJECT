// Supabase Edge Function: send-push
// Receives a request from the authenticated Cooksy mobile app and dispatches
// real remote push notifications through the Expo Push Service.

const EXPO_PUSH_ENDPOINT = 'https://exp.push.service/api/v2/push/send';

interface PushRequestBody {
  tokens?: string[];
  title?: string;
  body?: string;
  data?: Record<string, string>;
}

interface ExpoPushTicket {
  status: 'ok' | 'error';
  details?: {
    error?: string;
  };
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = (await req.json()) as PushRequestBody;
    const rawTokens = Array.isArray(payload.tokens) ? payload.tokens : [];
    const validTokens = rawTokens.filter(
      (t) => typeof t === 'string' && t.startsWith('ExponentPushToken[')
    );

    if (validTokens.length === 0) {
      return new Response(
        JSON.stringify({ sent: 0, invalidTokens: [], message: 'No valid Expo push tokens.' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const title = payload.title?.trim() || 'Cooksy Reminder';
    const body = payload.body?.trim() || 'Check your pantry and planned meals!';
    const data = payload.data ?? { screen: '/(tabs)/planner' };

    const messages = validTokens.map((to) => ({
      to,
      sound: 'default',
      title,
      body,
      data,
    }));

    const expoRes = await fetch(EXPO_PUSH_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    if (!expoRes.ok) {
      const errText = await expoRes.text();
      return new Response(
        JSON.stringify({ error: `Expo Push Service error: ${errText}` }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const expoJson = (await expoRes.json()) as { data?: ExpoPushTicket[] };
    const tickets = expoJson.data ?? [];
    const invalidTokens: string[] = [];

    tickets.forEach((ticket, idx) => {
      if (
        ticket.status === 'error' &&
        ticket.details?.error === 'DeviceNotRegistered' &&
        validTokens[idx]
      ) {
        invalidTokens.push(validTokens[idx]);
      }
    });

    return new Response(
      JSON.stringify({
        sent: validTokens.length - invalidTokens.length,
        invalidTokens,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
