'use client';

const CAMPAIGN_ID = 'FUNPJHYYJQG';

function openCheckout() {
  window.FundraiseUp?.openCheckout(CAMPAIGN_ID);
}

export default function DonatePage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-2 text-stone-800">Support St. Nicholas</h1>
      <p className="text-stone-500 mb-10 leading-relaxed">
        Your gift sustains the life of the parish — Divine Liturgy, outreach, education, and the maintenance of our sacred space. All gifts are tax-deductible.
      </p>

      {/* General donation button */}
      <section className="bg-white rounded-xl shadow p-8 mb-8">
        <h2 className="text-xl font-semibold mb-2 text-stone-700">General Offering</h2>
        <p className="text-stone-500 text-sm mb-6">
          Support the day-to-day needs of the parish with a one-time or recurring gift.
        </p>
        <button
          onClick={openCheckout}
          className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
        >
          Donate Now
        </button>
      </section>

      {/* Specific fund buttons */}
      <section className="grid sm:grid-cols-2 gap-6">
        {[
          { label: 'Building Fund', desc: 'Help us maintain and renovate our beloved church building.' },
          { label: 'Outreach Ministry', desc: 'Support our food pantry, prison ministry, and community programs.' },
          { label: 'Youth Education', desc: 'Fund Sunday school, VBS, and youth retreat programs.' },
          { label: 'Candle & Altar Fund', desc: 'Keep the lampadas burning and the altar supplied.' },
        ].map(({ label, desc }) => (
          <div key={label} className="bg-white rounded-xl shadow p-6 flex flex-col gap-3">
            <h3 className="font-semibold text-stone-800">{label}</h3>
            <p className="text-stone-500 text-sm flex-1">{desc}</p>
            <button
              onClick={openCheckout}
              className="bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              Give to {label}
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
