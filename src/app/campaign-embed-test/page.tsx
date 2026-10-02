'use client';

import { useEffect, useRef, useState } from 'react';

const CAMPAIGN_URL = 'https://agrrnpfp.donorsupport.co/page/FUNVUCWLYJU';

export default function CampaignEmbedTestPage() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeStatus, setIframeStatus] = useState<'loading' | 'blocked' | 'loaded'>('loading');
  const [injectAttempted, setInjectAttempted] = useState(false);
  const [injectError, setInjectError] = useState<string | null>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const timer = setTimeout(() => {
      // If still loading after 4s, likely blocked by X-Frame-Options
      setIframeStatus('blocked');
    }, 4000);

    iframe.onload = () => {
      clearTimeout(timer);
      setIframeStatus('loaded');
    };

    return () => clearTimeout(timer);
  }, []);

  function attemptInject() {
    setInjectAttempted(true);
    try {
      const iframe = iframeRef.current;
      if (!iframe) return;
      // This will throw a cross-origin security error
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) throw new Error('Cannot access iframe document (cross-origin blocked)');
      const style = doc.createElement('style');
      style.textContent = '.benefit-card-radio { display: none !important; }';
      doc.head.appendChild(style);
      setInjectError(null);
    } catch (err) {
      setInjectError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-2 text-stone-800">Campaign Embed Test</h1>
      <p className="text-stone-500 mb-2 leading-relaxed max-w-2xl">
        Testing whether a FRU Campaign Landing Page can be iframed and whether elements can be hidden via JS/CSS injection from the parent page.
      </p>
      <a
        href={CAMPAIGN_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-amber-700 hover:underline text-sm font-mono"
      >
        {CAMPAIGN_URL} ↗
      </a>

      {/* Status */}
      <div className="mt-8 mb-4 flex flex-wrap gap-3 items-center">
        <span className={`inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full ${
          iframeStatus === 'loading' ? 'bg-amber-100 text-amber-800' :
          iframeStatus === 'blocked' ? 'bg-red-100 text-red-700' :
          'bg-green-100 text-green-800'
        }`}>
          <span className={`w-2 h-2 rounded-full ${
            iframeStatus === 'loading' ? 'bg-amber-400 animate-pulse' :
            iframeStatus === 'blocked' ? 'bg-red-500' :
            'bg-green-500'
          }`} />
          iframe: {iframeStatus === 'loading' ? 'loading…' : iframeStatus === 'blocked' ? 'blocked by X-Frame-Options' : 'loaded'}
        </span>

        <button
          onClick={attemptInject}
          className="bg-stone-800 hover:bg-stone-700 text-white text-xs font-medium px-4 py-1.5 rounded-full transition-colors"
        >
          Attempt CSS injection
        </button>
      </div>

      {injectAttempted && (
        <div className={`mb-4 rounded-lg p-4 text-sm font-mono ${injectError ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {injectError ? `SecurityError: ${injectError}` : 'Injection succeeded (unexpected — check iframe origin)'}
        </div>
      )}

      {/* Explanation */}
      <div className="mb-6 bg-stone-50 border border-stone-200 rounded-xl p-5 text-sm text-stone-600 leading-relaxed space-y-2">
        <p><strong className="text-stone-800">Why this fails:</strong></p>
        <p>1. <strong>X-Frame-Options / CSP frame-ancestors</strong> — FRU campaign pages send headers that prevent browsers from loading them in an iframe at all.</p>
        <p>2. <strong>Same-origin policy</strong> — Even if the iframe loaded, the parent page cannot read or modify its DOM because the origins differ (<code className="bg-stone-100 px-1 rounded">agrrnpfp.donorsupport.co</code> ≠ your domain).</p>
        <p>Clients cannot hide or modify elements on a hosted FRU Campaign Landing Page from their own site.</p>
      </div>

      {/* iframe attempt */}
      <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100" style={{ height: 600 }}>
        <iframe
          ref={iframeRef}
          src={CAMPAIGN_URL}
          className="w-full h-full"
          title="FRU Campaign Embed Test"
        />
      </div>
    </div>
  );
}
