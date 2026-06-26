import { NextRequest, NextResponse } from 'next/server';

const ERROR_EXPLANATIONS: Record<string, string> = {
  forbidden: 'Your API key does not have permission for this endpoint, or the livemode setting does not match the key type. Check Dashboard → Settings → API Keys for the required permission scope.',
  unauthorized: 'The API key is missing or invalid. Check that FRU_API_KEY is set correctly in .env.local.',
  not_found: 'The resource does not exist. Check the endpoint path and any IDs in the URL.',
  parameter_required: 'A required parameter is missing from the request body or query string.',
  parameter_invalid: 'A parameter value is not valid. Check types and allowed values.',
  parameter_unexpected: 'An unexpected parameter was included in the request.',
  rate_limit_exceeded: 'Too many requests. Slow down and try again shortly.',
  concurrent_requests_limit_exceeded: 'Account limit: max 3 parallel requests at once. Run requests sequentially.',
  tokens_rate_limit_exceeded: 'Too many API tokens used within a time period. Wait and retry.',
  requests_rate_limit_exceeded: 'Organization has reached the API request limit for this period.',
  stripe_rate_limit_exceeded: 'Too many requests to Stripe. Slow down.',
  stripe_error: 'A Stripe payment error occurred. Check the stripe_error field in the response for details.',
  update_expired: 'Update attempted after the allowed 24-hour window. Only API-created donations can be updated.',
  update_conflict: 'Request conflicts with another in-flight request. Retry sequentially.',
  internal_server_error: 'Fundraise Up returned a server error. This is on their side — try again.',
};

export async function POST(req: NextRequest) {
  const { method = 'GET', path, body, livemode = true, extraHeaders = {} } = await req.json();

  const apiKey = process.env.FRU_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'FRU_API_KEY not set in .env.local' }, { status: 400 });
  }

  const sep = path.includes('?') ? '&' : '?';
  const url = `https://api.fundraiseup.com/v1${path}${sep}livemode=${livemode}`;

  const requestHeaders: Record<string, string> = {
    'Authorization': `Bearer ${apiKey.slice(0, 8)}…`,
    'Content-Type': 'application/json',
    ...extraHeaders,
  };

  const fetchHeaders: Record<string, string> = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    ...extraHeaders,
  };

  const curl = [
    `curl -X ${method}`,
    `  '${url}'`,
    ...Object.entries(requestHeaders).map(([k, v]) => `  -H '${k}: ${v}'`),
    method !== 'GET' && body ? `  -d '${JSON.stringify(body)}'` : null,
  ].filter(Boolean).join(' \\\n');

  const startTime = Date.now();

  try {
    const response = await fetch(url, {
      method,
      headers: fetchHeaders,
      body: method !== 'GET' && body ? JSON.stringify(body) : undefined,
    });

    const elapsed = Date.now() - startTime;
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => { responseHeaders[key] = value; });

    const data = await response.json();

    const errorCode = data?.error?.code as string | undefined;
    const explanation = errorCode ? ERROR_EXPLANATIONS[errorCode] ?? null : null;

    return NextResponse.json({
      request: { method, url, headers: requestHeaders, body: body ?? null },
      response: { status: response.status, headers: responseHeaders, data },
      meta: { elapsed, curl, explanation },
    });
  } catch (err) {
    const elapsed = Date.now() - startTime;
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({
      request: { method, url, headers: requestHeaders, body: body ?? null },
      response: null,
      meta: { elapsed, curl, explanation: null, fetchError: message },
    }, { status: 500 });
  }
}
