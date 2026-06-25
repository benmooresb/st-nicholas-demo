const ORG_CODE = process.env.NEXT_PUBLIC_FRU_ORG_CODE ?? 'AFNPYQHX';
const CAMPAIGN_ID = 'FUNPJHYYJQG';
const campaignUrl = `https://${ORG_CODE.toLowerCase()}.donorsupport.co/page/${CAMPAIGN_ID}`;

export default function CampaignPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-2 text-stone-800">Bell Tower Restoration Campaign</h1>
      <p className="text-stone-500 mb-10 leading-relaxed max-w-2xl">
        Our historic bell tower needs restoration to preserve its beauty and structural integrity for generations to come. Help us reach our goal by making a gift today.
      </p>

      <section className="bg-white rounded-xl shadow p-8 mb-6 flex flex-col sm:flex-row gap-8 items-start">
        <div className="text-6xl">🔔</div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold text-stone-800 mb-2">Bell Tower Restoration</h2>
          <p className="text-stone-500 text-sm leading-relaxed mb-6">
            Built in 1952, our bell tower has served as a beacon for the faithful for over 70 years. Restoration work will include structural repairs, repointing, and a fresh coat of traditional iconographic detail at the crown.
          </p>
          <a
            href={campaignUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Give to This Campaign →
          </a>
        </div>
      </section>

      {/* Dev reference */}
      <div className="bg-stone-800 rounded-xl p-4 text-xs font-mono">
        <span className="text-stone-400">Campaign URL: </span>
        <a
          href={campaignUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-amber-400 hover:underline break-all"
        >
          {campaignUrl}
        </a>
      </div>
    </div>
  );
}
