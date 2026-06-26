'use client';

import { useState } from 'react';

type ApiResult = {
  request: { method: string; url: string; headers: Record<string, string>; body: unknown };
  response: { status: number; headers: Record<string, string>; data: unknown } | null;
  meta: { elapsed: number; curl: string; explanation: string | null; fetchError?: string };
};

type Preset = { label: string; method: string; path: string; body: string; description: string };

const PRESET_GROUPS: { group: string; presets: Preset[] }[] = [
  {
    group: 'Campaigns',
    presets: [
      { label: 'List Campaigns', method: 'GET', path: '/campaigns', body: '', description: 'List all campaigns with pagination. Filter by account or designation. Added June 2026.' },
      { label: 'Get Campaign', method: 'GET', path: '/campaigns/{id}', body: '', description: 'Retrieve a single campaign by ID. Replace {id} with a campaign ID.' },
      { label: 'Assign Designations', method: 'POST', path: '/campaigns/{id}/designations/assign', body: '{\n  "items": [{ "id": "DESIGNATION_ID" }]\n}', description: 'Assign up to 100 designations to a campaign. Replace {id} with a campaign ID.' },
      { label: 'Unassign Designations', method: 'POST', path: '/campaigns/{id}/designations/unassign', body: '{\n  "items": [{ "id": "DESIGNATION_ID" }]\n}', description: 'Remove designations from a campaign. Up to 100 per request.' },
    ],
  },
  {
    group: 'Donations',
    presets: [
      { label: 'List Donations', method: 'GET', path: '/donations', body: '', description: 'Returns donation records — amount, currency, date, supporter ID, payment method, designation, and recurring plan info.' },
      { label: 'List Donations (with upgrade link)', method: 'GET', path: '/donations?include=upgrade_link', body: '', description: 'Includes one_time_to_recurring_upgrade_link in each donation. Field is null for non-eligible donations. Added April 2026.' },
      { label: 'Get Donation', method: 'GET', path: '/donations/{id}', body: '', description: 'Retrieve a single donation by ID.' },
      { label: 'Calculate Fee', method: 'GET', path: '/donations/fee?amount=10000&currency=USD', body: '', description: 'Calculate the processing fee for a given donation amount (in cents) and currency. Added April 2026.' },
      { label: 'Create Donation', method: 'POST', path: '/donations', body: '{\n  "livemode": true,\n  "amount": 10000,\n  "currency": "USD",\n  "designation": { "id": "DESIGNATION_ID" },\n  "supporter": { "id": "SUPPORTER_ID" },\n  "payment_method": {\n    "stripe": { "id": "PAYMENT_METHOD_ID" }\n  }\n}', description: 'Create a donation. Designation is required. Supports credit/debit, Apple Pay, Google Pay, ACH, BACS.' },
      { label: 'Update Donation', method: 'POST', path: '/donations/{id}', body: '{\n  "amount": 15000\n}', description: 'Update a donation. Only works within 24 hours of creation and only for API-created donations.' },
    ],
  },
  {
    group: 'Recurring Plans',
    presets: [
      { label: 'List Recurring Plans', method: 'GET', path: '/recurring_plans', body: '', description: 'Returns recurring giving plans — frequency, amount, status, next charge date. Includes grouped_donation_id and source_of_funds.' },
      { label: 'Get Recurring Plan', method: 'GET', path: '/recurring_plans/{id}', body: '', description: 'Retrieve a single recurring plan by ID.' },
    ],
  },
  {
    group: 'Supporters',
    presets: [
      { label: 'List Supporters', method: 'GET', path: '/supporters', body: '', description: 'Returns supporters (donors). Includes latest address, phone, and employer data from donations.' },
      { label: 'Get Supporter', method: 'GET', path: '/supporters/{id}', body: '', description: 'Retrieve a single supporter by ID.' },
    ],
  },
  {
    group: 'Designations',
    presets: [
      { label: 'List Designations', method: 'GET', path: '/designations', body: '', description: 'List designations with pagination. Filter by campaign or creation date. Added June 2026.' },
      { label: 'Get Designation', method: 'GET', path: '/designations/{id}', body: '', description: 'Retrieve a single designation by ID.' },
      { label: 'Create Designation', method: 'POST', path: '/designations', body: '{\n  "name": "New Designation",\n  "description": "A giving fund"\n}', description: 'Create a new designation.' },
      { label: 'Update Designation', method: 'POST', path: '/designations/{id}', body: '{\n  "name": "Updated Name"\n}', description: 'Update an existing designation by ID.' },
      { label: 'Delete Designation', method: 'DELETE', path: '/designations/{id}', body: '', description: 'Delete a designation by ID.' },
      { label: 'Batch Create Designations', method: 'POST', path: '/designations/batch/create', body: '{\n  "items": [\n    { "name": "Designation A" },\n    { "name": "Designation B" }\n  ]\n}', description: 'Create up to 100 designations in one request. Processes each item independently — partial success allowed.' },
      { label: 'Batch Update Designations', method: 'POST', path: '/designations/batch/update', body: '{\n  "items": [\n    { "id": "ID_1", "name": "Updated A" }\n  ]\n}', description: 'Update up to 100 designations in one request.' },
      { label: 'Batch Delete Designations', method: 'POST', path: '/designations/batch/delete', body: '{\n  "items": [\n    { "id": "ID_1" },\n    { "id": "ID_2" }\n  ]\n}', description: 'Delete up to 100 designations in one request.' },
    ],
  },
  {
    group: 'Designation Groups',
    presets: [
      { label: 'List Designation Groups', method: 'GET', path: '/designation_groups', body: '', description: 'List designation groups with full tree hierarchy (designations and nested groups).' },
      { label: 'Get Designation Group', method: 'GET', path: '/designation_groups/{id}', body: '', description: 'Retrieve a single designation group with its children.' },
      { label: 'Assign to Group', method: 'POST', path: '/designation_groups/{id}/designations/assign', body: '{\n  "items": [{ "id": "DESIGNATION_ID" }]\n}', description: 'Assign designations to a group. Up to 100 per request.' },
      { label: 'Unassign from Group', method: 'POST', path: '/designation_groups/{id}/designations/unassign', body: '{\n  "items": [{ "id": "DESIGNATION_ID" }]\n}', description: 'Remove designations from a group. Up to 100 per request.' },
    ],
  },
  {
    group: 'Designation Configurations',
    presets: [
      { label: 'List Designation Configs', method: 'GET', path: '/designation_configurations', body: '', description: 'List relationships between designations and campaigns. Filter by repeat, designation, or campaign. Added February 2026.' },
      { label: 'Get Designation Config', method: 'GET', path: '/designation_configurations/{id}', body: '', description: 'Retrieve a single designation configuration. Includes repeat type (one-time, recurring, all).' },
    ],
  },
  {
    group: 'Events',
    presets: [
      { label: 'List Events', method: 'GET', path: '/events', body: '', description: 'Retrieve events from your Audit Log. transaction_attempt.* events now include a payments[] array. Top-level donation and recurring_plan are deprecated (removed 2026-10-30).' },
    ],
  },
  {
    group: 'Fundraisers',
    presets: [
      { label: 'List Fundraisers', method: 'GET', path: '/fundraisers', body: '', description: 'List supporter-created fundraisers. Includes created_at. Filter by creation date.' },
      { label: 'Get Fundraiser', method: 'GET', path: '/fundraisers/{id}', body: '', description: 'Retrieve a single fundraiser by ID.' },
      { label: 'Create Fundraiser', method: 'POST', path: '/fundraisers', body: '{\n  "campaign": { "id": "CAMPAIGN_ID" },\n  "name": "My Fundraiser",\n  "goal": 100000\n}', description: 'Create a supporter fundraiser linked to a campaign.' },
    ],
  },
  {
    group: 'Access & Upgrade Links',
    presets: [
      { label: 'Get Donor Auth Link', method: 'POST', path: '/access_links/donors', body: '{\n  "supporter": { "id": "SUPPORTER_ID" }\n}', description: 'Generate a secure Donor Portal login link for a supporter.' },
      { label: 'Get Upgrade Link', method: 'POST', path: '/upgrade_links/donations/{id}', body: '', description: 'Generate a permanent upgrade link for a one-time donation so the donor can convert to recurring. Requires Upgrade Links — Write permission. Added May 2026.' },
    ],
  },
];

const ERROR_EXPLANATIONS: Record<string, string> = {
  forbidden: 'Your API key does not have permission for this endpoint, or the livemode setting does not match the key type (live key vs. test key). Check Dashboard → Settings → API Keys for the required permission.',
  unauthorized: 'The API key is missing or invalid. Check that FRU_API_KEY is set correctly in .env.local.',
  not_found: 'The resource does not exist. Check the endpoint path and any IDs in the URL.',
  parameter_required: 'A required parameter is missing from the request body or query string.',
  parameter_invalid: 'A parameter value is not valid. Check types and allowed values.',
  parameter_unexpected: 'An unexpected parameter was included in the request.',
  rate_limit_exceeded: 'Too many requests. Slow down and try again shortly.',
  concurrent_requests_limit_exceeded: 'Account limit: max 3 parallel requests. Run requests sequentially.',
  tokens_rate_limit_exceeded: 'Too many API tokens used within a time period. Wait and retry.',
  requests_rate_limit_exceeded: 'Organization has reached the API request limit for this period.',
  stripe_rate_limit_exceeded: 'Too many requests made to Stripe. Slow down.',
  stripe_error: 'A Stripe payment processing error occurred. Check stripe_error in the response for details.',
  update_expired: 'Update attempted after the allowed time period (24 hours for API-created donations).',
  update_conflict: 'Request conflicts with another in-flight request. Retry sequentially.',
  internal_server_error: 'Fundraise Up returned a server error. Try again shortly.',
};

function StatusBadge({ status }: { status: number }) {
  const color = status < 300 ? 'bg-green-700 text-green-100' : status < 500 ? 'bg-amber-600 text-amber-100' : 'bg-red-700 text-red-100';
  return <span className={`text-xs font-bold px-2 py-0.5 rounded ${color}`}>{status}</span>;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button onClick={copy} className="text-xs bg-stone-700 hover:bg-stone-600 text-stone-300 px-2 py-1 rounded transition-colors">
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function CollapsibleSection({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-stone-700 rounded-lg overflow-hidden mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-stone-800 hover:bg-stone-750 text-left text-sm font-medium text-stone-300"
      >
        <span>{title}</span>
        <span className="text-stone-500 text-xs">{open ? '▲ collapse' : '▼ expand'}</span>
      </button>
      {open && <div className="bg-stone-900 p-4">{children}</div>}
    </div>
  );
}

export default function ApiPlaygroundPage() {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/donations');
  const [body, setBody] = useState('');
  const [livemode, setLivemode] = useState(true);
  const [extraHeaders, setExtraHeaders] = useState<{ key: string; value: string }[]>([]);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>('List Donations');
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  function addHeader() {
    setExtraHeaders(h => [...h, { key: '', value: '' }]);
  }
  function removeHeader(i: number) {
    setExtraHeaders(h => h.filter((_, idx) => idx !== i));
  }
  function updateHeader(i: number, field: 'key' | 'value', val: string) {
    setExtraHeaders(h => h.map((row, idx) => idx === i ? { ...row, [field]: val } : row));
  }

  function selectPreset(preset: Preset) {
    setMethod(preset.method);
    setPath(preset.path);
    setBody(preset.body);
    setActivePreset(preset.label);
  }

  async function send() {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      let parsedBody;
      if (method !== 'GET' && method !== 'DELETE' && body) {
        try { parsedBody = JSON.parse(body); }
        catch { setError('Request body is not valid JSON.'); setLoading(false); return; }
      }
      const res = await fetch('/api/fru', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method, path, livemode, body: parsedBody,
          extraHeaders: Object.fromEntries(
            extraHeaders.filter(h => h.key.trim()).map(h => [h.key.trim(), h.value.trim()])
          ),
        }),
      });
      const json: ApiResult = await res.json();
      setResult(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  const activePresetObj = PRESET_GROUPS.flatMap(g => g.presets).find(p => p.label === activePreset);

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <div className="flex items-start justify-between mb-2">
        <h1 className="text-3xl font-bold text-stone-800">REST API Playground</h1>
        <a
          href="https://api.fundraiseup.com/v1/docs/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-amber-700 hover:underline mt-2"
        >
          API Reference →
        </a>
      </div>
      <p className="text-stone-500 mb-8 text-sm">
        Requests are proxied server-side through <code className="bg-stone-100 px-1 rounded">/api/fru</code> — your API key never touches the browser.
      </p>

      {/* Preset groups */}
      <div className="mb-6">
        <p className="text-xs uppercase tracking-widest text-stone-400 mb-3">Endpoints</p>
        <div className="space-y-3">
          {PRESET_GROUPS.map(({ group, presets }) => (
            <div key={group} className="border border-stone-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setActiveGroup(activeGroup === group ? null : group)}
                className="w-full flex items-center justify-between px-4 py-2.5 bg-stone-50 hover:bg-stone-100 text-left text-sm font-semibold text-stone-700"
              >
                <span>{group}</span>
                <span className="text-stone-400 text-xs">{activeGroup === group ? '▲' : '▼'} {presets.length} endpoints</span>
              </button>
              {activeGroup === group && (
                <div className="p-3 flex flex-wrap gap-2 bg-white border-t border-stone-100">
                  {presets.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => selectPreset(p)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors flex items-center gap-1.5 ${activePreset === p.label ? 'bg-amber-600 border-amber-600 text-white' : 'bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-700'}`}
                    >
                      <span className={`font-mono font-bold ${p.method === 'GET' ? 'text-green-600' : p.method === 'POST' ? 'text-blue-600' : p.method === 'DELETE' ? 'text-red-600' : 'text-stone-500'} ${activePreset === p.label ? '!text-white' : ''}`}>
                        {p.method}
                      </span>
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        {activePresetObj && (
          <p className="mt-2 text-xs text-stone-400 italic px-1">{activePresetObj.description}</p>
        )}
      </div>

      {/* Request builder */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <p className="text-xs uppercase tracking-widest text-stone-400 mb-3">Request</p>
        <div className="flex gap-3 mb-4">
          <select
            value={method}
            onChange={(e) => { setMethod(e.target.value); setActivePreset(null); }}
            className="border border-stone-200 rounded-lg px-3 py-2 text-sm font-mono bg-stone-50"
          >
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <div className="flex-1 flex items-center gap-0">
            <span className="text-stone-400 text-sm font-mono bg-stone-50 border border-r-0 border-stone-200 rounded-l-lg px-3 py-2 whitespace-nowrap">
              /v1
            </span>
            <input
              value={path}
              onChange={(e) => { setPath(e.target.value); setActivePreset(null); }}
              placeholder="/donations"
              className="flex-1 border border-stone-200 rounded-r-lg px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>
        {method !== 'GET' && method !== 'DELETE' && (
          <div className="mb-4">
            <p className="text-xs text-stone-400 mb-1">Request Body (JSON)</p>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder='{"key": "value"}'
              rows={6}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
        )}
        {/* Extra headers */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-stone-400">Additional Headers</p>
            <button onClick={addHeader} className="text-xs text-amber-700 hover:text-amber-600 font-medium">+ Add header</button>
          </div>
          {extraHeaders.length === 0 && (
            <p className="text-xs text-stone-300 italic">None — click &quot;Add header&quot; to add e.g. <code className="bg-stone-100 px-1 rounded">If-None-Match</code></p>
          )}
          {extraHeaders.map((row, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                value={row.key}
                onChange={e => updateHeader(i, 'key', e.target.value)}
                placeholder="Header name"
                className="w-2/5 border border-stone-200 rounded-lg px-3 py-1.5 text-xs font-mono"
              />
              <input
                value={row.value}
                onChange={e => updateHeader(i, 'value', e.target.value)}
                placeholder="Value"
                className="flex-1 border border-stone-200 rounded-lg px-3 py-1.5 text-xs font-mono"
              />
              <button onClick={() => removeHeader(i)} className="text-stone-400 hover:text-red-500 text-xs px-2">✕</button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={send}
            disabled={loading}
            className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
          >
            {loading ? 'Sending…' : 'Send Request'}
          </button>
          <label className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer select-none">
            <div
              onClick={() => setLivemode(!livemode)}
              className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${livemode ? 'bg-amber-600' : 'bg-stone-300'}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${livemode ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className={livemode ? 'text-amber-700 font-medium' : 'text-stone-400'}>
              {livemode ? 'Live mode' : 'Test mode'}
            </span>
          </label>
        </div>
      </div>

      {/* Rate limit info */}
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 mb-6 text-xs text-stone-500">
        <span className="font-semibold text-stone-600">Rate limits:</span> Max 3 concurrent requests per account. All requests require <code className="bg-stone-100 px-1 rounded">livemode</code>. Pagination uses cursor-based <code className="bg-stone-100 px-1 rounded">starting_after</code> / <code className="bg-stone-100 px-1 rounded">ending_before</code> with a default of 10 results (<code className="bg-stone-100 px-1 rounded">limit</code> up to 100).
      </div>

      {/* Fetch error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 font-mono whitespace-pre-wrap mb-4">
          {error}
        </div>
      )}

      {/* Result panels */}
      {result && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-stone-800 rounded-xl px-5 py-3">
            {result.response && <StatusBadge status={result.response.status} />}
            <span className="text-stone-300 text-sm font-mono truncate">{result.request.method} {result.request.url}</span>
            <span className="ml-auto text-stone-500 text-xs shrink-0">{result.meta.elapsed}ms</span>
          </div>

          {result.meta.explanation && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">What this error means</p>
              <p className="text-sm text-amber-800">{result.meta.explanation}</p>
            </div>
          )}

          {result.meta.fetchError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
              Network error: {result.meta.fetchError}
            </div>
          )}

          <div className="bg-stone-900 rounded-xl overflow-hidden">
            <CollapsibleSection title="Request">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-stone-500 mb-1">Headers sent</p>
                  <pre className="text-amber-300 text-xs">{JSON.stringify(result.request.headers, null, 2)}</pre>
                </div>
                {result.request.body !== null && (
                  <div>
                    <p className="text-xs text-stone-500 mb-1">Body</p>
                    <pre className="text-amber-300 text-xs">{JSON.stringify(result.request.body, null, 2)}</pre>
                  </div>
                )}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title={`Response ${result.response ? `— ${result.response.status}` : ''}`} defaultOpen>
              {result.response ? (
                <pre className="text-green-300 text-xs leading-relaxed overflow-auto max-h-[500px]">
                  {JSON.stringify(result.response.data, null, 2)}
                </pre>
              ) : (
                <p className="text-stone-400 text-sm">No response received.</p>
              )}
            </CollapsibleSection>

            {result.response && (
              <CollapsibleSection title="Response Headers">
                <pre className="text-blue-300 text-xs leading-relaxed overflow-auto max-h-[300px]">
                  {JSON.stringify(result.response.headers, null, 2)}
                </pre>
              </CollapsibleSection>
            )}

            <CollapsibleSection title="cURL Equivalent">
              <div className="flex items-start justify-between gap-3">
                <pre className="text-yellow-300 text-xs leading-relaxed overflow-auto flex-1">{result.meta.curl}</pre>
                <CopyButton text={result.meta.curl} />
              </div>
              <p className="text-stone-500 text-xs mt-2">API key is truncated in the display. The copied version includes the truncated key — replace with your full key before running.</p>
            </CollapsibleSection>
          </div>
        </div>
      )}
    </div>
  );
}
