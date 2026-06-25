'use client';

import { useEffect, useRef, useState } from 'react';

type LogEntry = { id: number; time: string; event: string; data: unknown; open: boolean };

const EVENTS: { name: string; description: string }[] = [
  { name: 'donationCompleted', description: 'Fired when a donor successfully completes a donation. Payload includes amount, currency, donor info, and campaign.' },
  { name: 'checkoutOpened', description: 'Fired when the checkout modal opens. Useful for analytics — e.g. tracking how many people open vs. complete.' },
  { name: 'checkoutClosed', description: 'Fired when the modal is dismissed without completing a donation.' },
  { name: 'checkoutStepChanged', description: 'Fires on each step transition inside the checkout (amount → info → payment → confirmation).' },
  { name: 'recurringUpgradeOffered', description: 'Fired when the recurring upgrade prompt is shown to a one-time donor.' },
  { name: 'recurringUpgradeAccepted', description: 'Donor accepted the offer to convert their one-time gift to recurring.' },
  { name: 'recurringUpgradeDeclined', description: 'Donor declined the recurring upgrade offer.' },
];

let idCounter = 0;

function JsonTree({ value, depth = 0 }: { value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);

  if (value === null) return <span className="text-stone-400">null</span>;
  if (typeof value === 'boolean') return <span className="text-purple-400">{String(value)}</span>;
  if (typeof value === 'number') return <span className="text-blue-400">{value}</span>;
  if (typeof value === 'string') return <span className="text-green-400">"{value}"</span>;

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-stone-400">[]</span>;
    return (
      <span>
        <button onClick={() => setOpen(!open)} className="text-stone-400 hover:text-white text-xs">
          {open ? '▼' : '▶'} [{value.length}]
        </button>
        {open && (
          <div className="ml-4 border-l border-stone-700 pl-3 mt-1">
            {value.map((v, i) => (
              <div key={i} className="my-0.5">
                <span className="text-stone-500 text-xs">{i}: </span>
                <JsonTree value={v} depth={depth + 1} />
              </div>
            ))}
          </div>
        )}
      </span>
    );
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value as object);
    if (keys.length === 0) return <span className="text-stone-400">{'{}'}</span>;
    return (
      <span>
        <button onClick={() => setOpen(!open)} className="text-stone-400 hover:text-white text-xs">
          {open ? '▼' : '▶'} {'{'}…{'}'}
        </button>
        {open && (
          <div className="ml-4 border-l border-stone-700 pl-3 mt-1">
            {keys.map((k) => (
              <div key={k} className="my-0.5">
                <span className="text-amber-300 text-xs">"{k}"</span>
                <span className="text-stone-500 text-xs">: </span>
                <JsonTree value={(value as Record<string, unknown>)[k]} depth={depth + 1} />
              </div>
            ))}
          </div>
        )}
      </span>
    );
  }

  return <span className="text-stone-300">{String(value)}</span>;
}

export default function JsApiDemoPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [ready, setReady] = useState(false);
  const [elementId, setElementId] = useState('');
  const listenersAttached = useRef(false);

  function addLog(event: string, data: unknown) {
    setLogs((prev) => [
      { id: idCounter++, time: new Date().toLocaleTimeString(), event, data, open: true },
      ...prev,
    ]);
  }

  function toggleLog(id: number) {
    setLogs((prev) => prev.map(l => l.id === id ? { ...l, open: !l.open } : l));
  }

  useEffect(() => {
    if (listenersAttached.current) return;

    function attachListeners() {
      if (!window.FundraiseUp) return;
      listenersAttached.current = true;
      setReady(true);
      for (const { name } of EVENTS) {
        window.FundraiseUp!.on(name, (data) => addLog(name, data));
      }
    }

    if (window.FundraiseUp) {
      attachListeners();
    } else {
      const interval = setInterval(() => {
        if (window.FundraiseUp) { clearInterval(interval); attachListeners(); }
      }, 200);
      return () => clearInterval(interval);
    }
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-2 text-stone-800">JS API Demo</h1>
      <p className="text-stone-500 mb-8 text-sm leading-relaxed">
        All Fundraise Up JS events are wired up below. Trigger actions with the buttons, then inspect the live event payloads.{' '}
        <a href="https://api.fundraiseup.com/v1/docs/" target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">
          JS API Reference →
        </a>
      </p>

      {/* Status */}
      <div className={`inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full mb-8 ${ready ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
        <span className={`w-2 h-2 rounded-full ${ready ? 'bg-green-500' : 'bg-amber-400 animate-pulse'}`} />
        {ready ? 'FundraiseUp loaded — all listeners active' : 'Waiting for FundraiseUp to load…'}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left: controls + event reference */}
        <div>
          <div className="mb-4">
            <label className="text-xs text-stone-500 mb-1 block">
              Campaign ID <span className="text-stone-400">(from your FRU dashboard → Campaigns)</span>
            </label>
            <input
              value={elementId}
              onChange={(e) => setElementId(e.target.value.trim())}
              placeholder="e.g. FUNPJHYYJQG"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="flex flex-wrap gap-3 mb-8">
            <button
              onClick={() => {
                if (!elementId) { alert('Enter a Campaign ID above first.'); return; }
                window.FundraiseUp?.openCheckout(elementId);
              }}
              disabled={!ready}
              className="bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              openCheckout()
            </button>
            <button
              onClick={() => setLogs([])}
              className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              Clear Log
            </button>
          </div>

          {/* Event reference */}
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-400 mb-3">Event Reference</p>
            <div className="space-y-2">
              {EVENTS.map(({ name, description }) => (
                <div key={name} className="bg-white rounded-lg shadow-sm p-3 border border-stone-100">
                  <p className="text-xs font-mono font-bold text-stone-800 mb-1">{name}</p>
                  <p className="text-xs text-stone-500 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: live log */}
        <div>
          <p className="text-xs uppercase tracking-widest text-stone-400 mb-3">
            Live Event Log {logs.length > 0 && <span className="text-amber-600">({logs.length})</span>}
          </p>
          <div className="bg-stone-900 rounded-xl p-4 min-h-[400px] max-h-[700px] overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-stone-500 text-sm italic">No events yet. Click openCheckout() to trigger some.</p>
            ) : (
              logs.map((entry) => (
                <div key={entry.id} className="mb-3 border border-stone-700 rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleLog(entry.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 bg-stone-800 hover:bg-stone-750 text-left"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                    <span className="text-amber-400 font-mono text-xs font-bold flex-1">{entry.event}</span>
                    <span className="text-stone-500 text-xs">{entry.time}</span>
                    <span className="text-stone-500 text-xs ml-2">{entry.open ? '▲' : '▼'}</span>
                  </button>
                  {entry.open && (
                    <div className="px-3 py-3 text-xs font-mono leading-relaxed">
                      <JsonTree value={entry.data} />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
