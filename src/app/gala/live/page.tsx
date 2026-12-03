'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { DonationItem } from '@/app/api/gala/route';

const GOAL = 10_000;
const POLL_MS = 5_000;
const POPUP_DURATION = 4_000;
const QR_PATH = '/?form=FUNSGGKVUSW&fundraiseupLivemode=no';
const BC_CHANNEL = 'gala-operator';

type Pledge = { id: string; name: string; amount: number };
type OperatorState = { pledges: Pledge[]; hiddenIds: string[]; namesVisible: boolean };

function loadOperatorState(): OperatorState {
  try {
    const raw = localStorage.getItem('gala-operator');
    if (raw) return JSON.parse(raw);
  } catch {}
  return { pledges: [], hiddenIds: [], namesVisible: true };
}

function saveOperatorState(state: OperatorState) {
  try { localStorage.setItem('gala-operator', JSON.stringify(state)); } catch {}
}

// --- Confetti ---
function Confetti({ active }: { active: boolean }) {
  const pieces = useRef(
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      color: ['#14325c', '#fbbf24', '#ef4444', '#22c55e', '#a855f7', '#fb923c'][i % 6],
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 1.4 + Math.random() * 1.2,
      size: 7 + Math.random() * 9,
      round: Math.random() > 0.5,
    }))
  ).current;

  if (!active) return null;
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 300 }}>
      {pieces.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            top: -20,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.round ? '50%' : '2px',
            animation: `galaConfetti ${p.duration}s ${p.delay}s linear forwards`,
          }}
        />
      ))}
    </div>
  );
}

// --- Ticker row ---
function parseAmount(amount: string) {
  return parseFloat(amount.replace(/,/g, ''));
}

function formatAmount(amount: string, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase(), minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseAmount(amount));
}

function formatTotal(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export default function GalaLivePage() {
  const [donations, setDonations] = useState<DonationItem[]>([]);
  const [stale, setStale] = useState(false);
  const [opState, setOpState] = useState<OperatorState>({ pledges: [], hiddenIds: [], namesVisible: true });
  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const [popupQueue, setPopupQueue] = useState<DonationItem[]>([]);
  const [currentPopup, setCurrentPopup] = useState<DonationItem | null>(null);
  const [confettiActive, setConfettiActive] = useState(false);
  const [pledgeName, setPledgeName] = useState('');
  const [pledgeAmount, setPledgeAmount] = useState('');
  const [panelOpen, setPanelOpen] = useState(true);

  const seenIds = useRef<Set<string>>(new Set());
  const isOperator = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('operator');
  const bcRef = useRef<BroadcastChannel | null>(null);
  const popupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load operator state from localStorage on mount
  useEffect(() => {
    setOpState(loadOperatorState());
  }, []);

  // QR code
  useEffect(() => {
    const url = window.location.origin.replace(/^http:/, 'https:') + QR_PATH;
    import('qrcode').then((QRCode) =>
      QRCode.toDataURL(url, { width: 220, margin: 1 }).then(setQrSrc)
    );
  }, []);

  // BroadcastChannel
  useEffect(() => {
    const bc = new BroadcastChannel(BC_CHANNEL);
    bcRef.current = bc;
    bc.onmessage = (e) => {
      if (e.data?.type === 'state') {
        setOpState(e.data.state);
      }
    };
    return () => bc.close();
  }, []);

  const broadcastState = useCallback((state: OperatorState) => {
    bcRef.current?.postMessage({ type: 'state', state });
  }, []);

  const updateOpState = useCallback((update: Partial<OperatorState>) => {
    setOpState((prev) => {
      const next = { ...prev, ...update };
      saveOperatorState(next);
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  // Polling
  const fetchDonations = useCallback(async () => {
    try {
      const res = await fetch('/api/gala');
      if (!res.ok) return;
      const json = await res.json();
      const incoming: DonationItem[] = json.donations ?? [];
      setStale(!!json.stale);

      setDonations(incoming);

      if (seenIds.current.size === 0) {
        // First load — seed seen IDs, no popups
        incoming.forEach((d) => seenIds.current.add(d.id));
      } else {
        const newOnes = incoming.filter((d) => !seenIds.current.has(d.id));
        newOnes.forEach((d) => seenIds.current.add(d.id));
        if (newOnes.length > 0) {
          setPopupQueue((q) => [...q, ...newOnes]);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchDonations();
    const id = setInterval(fetchDonations, POLL_MS);
    return () => clearInterval(id);
  }, [fetchDonations]);

  // Popup queue drain
  useEffect(() => {
    if (currentPopup || popupQueue.length === 0) return;
    const [next, ...rest] = popupQueue;
    setCurrentPopup(next);
    setPopupQueue(rest);
    setConfettiActive(true);
    popupTimer.current = setTimeout(() => {
      setCurrentPopup(null);
      setConfettiActive(false);
    }, POPUP_DURATION);
  }, [popupQueue, currentPopup]);

  useEffect(() => () => { if (popupTimer.current) clearTimeout(popupTimer.current); }, []);

  // Computed totals
  const visible = donations.filter((d) => !opState.hiddenIds.includes(d.id));
  const apiTotal = visible.reduce((s, d) => s + parseAmount(d.amount), 0);
  const pledgeTotal = opState.pledges.reduce((s, p) => s + p.amount, 0);
  const total = apiTotal + pledgeTotal;
  const pct = Math.min((total / GOAL) * 100, 100);

  const displayName = (d: DonationItem) =>
    opState.namesVisible ? d.displayName : d.displayName === 'A kind donor' ? 'A kind donor' : 'A generous donor';

  // Operator actions
  function addPledge() {
    const amt = parseFloat(pledgeAmount);
    if (!pledgeName.trim() || isNaN(amt) || amt <= 0) return;
    const pledge: Pledge = { id: `pledge-${Date.now()}`, name: pledgeName.trim(), amount: amt };
    updateOpState({ pledges: [...opState.pledges, pledge] });
    setPledgeName('');
    setPledgeAmount('');
  }

  function hideDonation(id: string) {
    updateOpState({ hiddenIds: [...opState.hiddenIds, id] });
  }

  function removePledge(id: string) {
    updateOpState({ pledges: opState.pledges.filter((p) => p.id !== id) });
  }

  return (
    <>
      {/* Confetti keyframes */}
      <style>{`
        @keyframes galaConfetti {
          to { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
        @keyframes galaTicker {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
      `}</style>

      <Confetti active={confettiActive} />

      {/* Popup */}
      {currentPopup && (
        <div
          className="fixed bottom-24 right-8 z-[200] bg-white rounded-2xl shadow-2xl border border-stone-100 px-8 py-6 max-w-xs text-center"
          style={{ animation: 'none' }}
        >
          <div className="text-4xl mb-2">🎉</div>
          <div className="text-lg font-bold text-stone-800">{displayName(currentPopup)}</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">
            {formatAmount(currentPopup.amount, currentPopup.currency)}
          </div>
          <div className="text-xs text-stone-400 mt-1">just donated!</div>
          {currentPopup.comment && currentPopup.displayName !== 'A kind donor' && (
            <div className="text-stone-500 text-sm mt-2 italic">&ldquo;{currentPopup.comment}&rdquo;</div>
          )}
        </div>
      )}

      <div className="min-h-screen bg-white flex flex-col" style={{ fontFamily: 'system-ui, sans-serif' }}>
        {/* Header */}
        <div style={{ background: '#14325c' }} className="px-10 py-5 flex items-center justify-between">
          <span className="text-white text-2xl font-bold tracking-tight">Gala Fundraiser — Live</span>
          {stale && <span className="text-amber-300 text-xs">⚠ Showing cached data</span>}
        </div>

        <div className="flex flex-1 gap-0">
          {/* Main area */}
          <div className="flex-1 flex flex-col px-12 py-10 gap-8">
            {/* Total */}
            <div>
              <div className="text-stone-400 text-sm uppercase tracking-widest mb-1">Total raised</div>
              <div className="text-6xl font-extrabold text-stone-900 tabular-nums">
                {formatTotal(total)}
              </div>
              <div className="text-stone-400 text-sm mt-1">Goal: $10,000</div>
            </div>

            {/* Progress bar */}
            <div>
              <div className="h-6 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: '#14325c' }}
                />
              </div>
              <div className="text-stone-400 text-xs mt-1 text-right">{pct.toFixed(1)}%</div>
            </div>

            {/* Ticker */}
            <div className="flex-1 overflow-hidden relative" style={{ maxHeight: 320 }}>
              <div className="text-stone-400 text-xs uppercase tracking-widest mb-3">Recent donations</div>
              <div className="overflow-hidden h-64 relative">
                {visible.length === 0 ? (
                  <p className="text-stone-300 text-sm italic">No donations yet.</p>
                ) : (
                  <div
                    style={{
                      animation: visible.length > 5 ? `galaTicker ${visible.length * 2}s linear infinite` : 'none',
                    }}
                  >
                    {[...visible, ...(visible.length > 5 ? visible : [])].map((d, i) => (
                      <div key={`${d.id}-${i}`} className="py-2 border-b border-stone-50">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-stone-800 flex-1">{displayName(d)}</span>
                          <span className="text-amber-600 font-bold">{formatAmount(d.amount, d.currency)}</span>
                          <span className="text-stone-300 text-xs">{new Date(d.time).toLocaleTimeString()}</span>
                        </div>
                        {d.comment && d.displayName !== 'A kind donor' && (
                          <div className="text-stone-400 text-xs mt-0.5 italic truncate">&ldquo;{d.comment}&rdquo;</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right column: QR + operator */}
          <div className="w-80 flex flex-col items-center px-8 py-10 gap-6 border-l border-stone-100">
            <div className="text-stone-500 text-sm font-semibold uppercase tracking-wider">Scan to give</div>
            {qrSrc ? (
              <img src={qrSrc} alt="QR code to donate" className="rounded-xl shadow" style={{ width: 220, height: 220 }} />
            ) : (
              <div className="w-56 h-56 bg-stone-100 rounded-xl animate-pulse" />
            )}
            <div className="text-stone-300 text-xs text-center break-all">{QR_PATH}</div>

            {/* Pledge count badge */}
            {opState.pledges.length > 0 && (
              <div className="text-xs text-stone-500 bg-stone-50 rounded-lg px-3 py-2 w-full text-center">
                +{opState.pledges.length} pledge{opState.pledges.length !== 1 ? 's' : ''} (
                {formatTotal(pledgeTotal)})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Operator panel */}
      {isOperator && (
        <div className="fixed inset-x-0 bg-stone-900 text-stone-100 z-[150] border-t border-stone-700" style={{ bottom: 56 }}>
          <button
            onClick={() => setPanelOpen((o) => !o)}
            className="w-full text-xs text-stone-400 hover:text-white py-1.5 text-center border-b border-stone-700"
          >
            {panelOpen ? '▼ Operator panel' : '▲ Operator panel'}
          </button>
          {panelOpen && <div className="p-5">
          <div className="max-w-4xl mx-auto flex flex-wrap gap-6 items-start">
            {/* Add pledge */}
            <div className="flex-1 min-w-56">
              <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">Add pledge</p>
              <div className="flex gap-2">
                <input
                  value={pledgeName}
                  onChange={(e) => setPledgeName(e.target.value)}
                  placeholder="Name"
                  className="bg-stone-800 border border-stone-600 rounded px-2 py-1 text-sm flex-1 text-white"
                />
                <input
                  value={pledgeAmount}
                  onChange={(e) => setPledgeAmount(e.target.value)}
                  placeholder="$"
                  type="number"
                  className="bg-stone-800 border border-stone-600 rounded px-2 py-1 text-sm w-20 text-white"
                />
                <button
                  onClick={addPledge}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1 rounded text-sm font-medium"
                >
                  Add
                </button>
              </div>
              {opState.pledges.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {opState.pledges.map((p) => (
                    <li key={p.id} className="flex items-center gap-2 text-xs text-stone-300">
                      <span className="flex-1">{p.name} — ${p.amount}</span>
                      <button onClick={() => removePledge(p.id)} className="text-stone-500 hover:text-red-400">✕</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Names toggle */}
            <div>
              <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">Names</p>
              <button
                onClick={() => updateOpState({ namesVisible: !opState.namesVisible })}
                className={`px-4 py-1.5 rounded text-sm font-medium border ${opState.namesVisible ? 'bg-green-700 border-green-600 text-white' : 'bg-stone-700 border-stone-600 text-stone-300'}`}
              >
                {opState.namesVisible ? 'Visible' : 'Hidden'}
              </button>
            </div>

            {/* Hide donations */}
            <div className="flex-1 min-w-56">
              <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">
                Hide donation <span className="text-stone-500">(click to hide)</span>
              </p>
              <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                {visible.slice(0, 20).map((d) => (
                  <button
                    key={d.id}
                    onClick={() => hideDonation(d.id)}
                    className="bg-stone-800 hover:bg-red-900 border border-stone-600 rounded px-2 py-0.5 text-xs text-stone-300"
                  >
                    {displayName(d)} {formatAmount(d.amount, d.currency)}
                  </button>
                ))}
              </div>
              {opState.hiddenIds.length > 0 && (
                <button
                  onClick={() => updateOpState({ hiddenIds: [] })}
                  className="mt-1 text-xs text-stone-500 hover:text-amber-400"
                >
                  Unhide all ({opState.hiddenIds.length})
                </button>
              )}
            </div>
          </div>
          </div>}
        </div>
      )}
    </>
  );
}
