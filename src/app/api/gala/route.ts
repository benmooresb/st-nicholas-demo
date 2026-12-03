import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'crypto';

type FRUDonation = {
  id: string;
  status: string;
  amount: string;
  currency: string;
  created_at: string;
  anonymous: boolean;
  comment: string | null;
  campaign: { id: string; name: string; type: string } | null;
  supporter: { first_name: string | null; last_name: string | null } | null;
};

export type DonationItem = {
  id: string;
  displayName: string;
  amount: string;
  currency: string;
  time: string;
  comment: string | null;
};

type Cache = { data: DonationItem[]; ts: number };
let cache: Cache | null = null;
const CACHE_TTL = 2_000;

const CAMPAIGN_IDS = new Set(
  [
    'FUNSGGKVUSW',
    'FUNTELWJYXH',
    'FUNCPPZLYKQ',
    process.env.GALA_STATION_ID,
  ].filter((id): id is string => typeof id === 'string' && id.length > 0)
);

async function fruFetch(url: string, apiKey: string, retries = 4): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: 'no-store',
    });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1_000 * 2 ** i));
      continue;
    }
    return res;
  }
  throw new Error('Rate limited after retries');
}

export async function GET(request: NextRequest) {
  const galaKey = process.env.GALA_KEY;
  if (!galaKey) {
    return NextResponse.json({ error: 'GALA_KEY not configured' }, { status: 503 });
  }
  const provided = request.headers.get('x-gala-key') ?? '';
  const keysMatch =
    provided.length === galaKey.length &&
    timingSafeEqual(Buffer.from(provided), Buffer.from(galaKey));
  if (!keysMatch) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (cache && Date.now() - cache.ts < CACHE_TTL) {
    return NextResponse.json({ donations: cache.data });
  }

  const apiKey = process.env.FRU_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'FRU_API_KEY not set' }, { status: 500 });
  }

  const donations: DonationItem[] = [];
  let cursor: string | null = null;
  let hasMore = true;
  const MAX_PAGES = 20;

  for (let page = 0; page < MAX_PAGES && hasMore; page++) {
    const url = new URL('https://api.fundraiseup.com/v1/donations');
    url.searchParams.set('livemode', 'false');
    url.searchParams.set('limit', '100');
    if (cursor) url.searchParams.set('starting_after', cursor);

    let res: Response;
    try {
      res = await fruFetch(url.toString(), apiKey);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (cache) return NextResponse.json({ donations: cache.data, stale: true });
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      if (cache) return NextResponse.json({ donations: cache.data, stale: true });
      return NextResponse.json({ error: body?.error ?? res.statusText, status: res.status }, { status: res.status });
    }

    const json = await res.json();
    const data: FRUDonation[] = json.data ?? [];
    hasMore = json.has_more ?? false;

    for (const d of data) {
      if (d.status !== 'succeeded') continue;
      if (!d.campaign?.id || !CAMPAIGN_IDS.has(d.campaign.id)) continue;

      const first = d.supporter?.first_name ?? '';
      const last = d.supporter?.last_name ?? '';
      const displayName =
        d.anonymous || (!first && !last) ? 'A kind donor' : `${first} ${last}`.trim();
      const comment = d.anonymous ? null : (d.comment ?? null);

      donations.push({ id: d.id, displayName, amount: d.amount, currency: d.currency, time: d.created_at, comment });
    }

    if (data.length > 0) cursor = data[data.length - 1].id;
  }

  cache = { data: donations, ts: Date.now() };
  return NextResponse.json({ donations });
}
