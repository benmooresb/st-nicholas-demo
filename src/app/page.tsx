
export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-stone-900 text-stone-100 py-24 px-6 text-center">
        <p className="text-amber-400 uppercase tracking-widest text-sm mb-3">Welcome</p>
        <h1 className="text-4xl sm:text-5xl font-bold mb-4">St. Nicholas Orthodox Church</h1>
        <p className="text-stone-300 max-w-xl mx-auto mb-8 text-lg leading-relaxed">
          A community rooted in the ancient faith — worship, fellowship, and service in the Orthodox Christian tradition.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a
            href="/donate"
            className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Support Our Parish
          </a>
          <a
            href="/campaign"
            className="border border-stone-500 hover:border-amber-400 hover:text-amber-400 text-stone-300 font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            View Campaign
          </a>
        </div>
      </section>

      {/* Goal Meter */}
      <section className="max-w-3xl mx-auto px-6 py-10">
        <a href="#XZVMLZVZ"></a>
      </section>

      {/* About */}
      <section className="max-w-4xl mx-auto px-6 py-16 grid sm:grid-cols-3 gap-8 text-center">
        {[
          { icon: '🕯️', title: 'Divine Liturgy', desc: 'Sundays at 9:30 AM. All are welcome to attend and witness the ancient worship of the Church.' },
          { icon: '📖', title: 'Adult Catechesis', desc: 'Wednesday evenings exploring Orthodox theology, history, and spiritual life.' },
          { icon: '🤲', title: 'Outreach', desc: 'Food pantry, prison ministry, and local community service rooted in love for neighbor.' },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="bg-white rounded-xl shadow p-6">
            <div className="text-4xl mb-3">{icon}</div>
            <h2 className="font-semibold text-lg mb-2">{title}</h2>
            <p className="text-stone-500 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* Impact Slider */}
      <section className="max-w-3xl mx-auto px-6 py-10">
        <a href="#XNMTGYFS"></a>
      </section>

      {/* Fundraisers Button */}
      <section className="max-w-3xl mx-auto px-6 py-10">
        <a href="#XWPSZDDV"></a>
      </section>

      {/* News */}
      <section className="bg-amber-50 border-t border-amber-100 py-14 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-stone-800">Parish News</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { date: 'June 15, 2026', title: 'Nativity of St. John the Forerunner', body: 'Join us for a festal Divine Liturgy followed by a parish meal. All are welcome.' },
              { date: 'June 29, 2026', title: 'Feast of Holy Apostles Peter & Paul', body: "We celebrate the Apostles' fast and the feast of our holy patrons with Liturgy and procession." },
              { date: 'July 4, 2026', title: 'Annual Stewardship Drive', body: 'Our summer stewardship campaign is underway. Your generosity sustains the parish year-round.' },
              { date: 'July 12, 2026', title: 'Iconography Workshop', body: 'A two-day introduction to traditional Byzantine iconography, open to all skill levels.' },
            ].map(({ date, title, body }) => (
              <div key={title} className="bg-white rounded-lg shadow-sm p-5 border border-amber-100">
                <p className="text-xs text-amber-700 font-medium mb-1 uppercase tracking-wide">{date}</p>
                <h3 className="font-semibold text-stone-800 mb-1">{title}</h3>
                <p className="text-stone-500 text-sm">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dev sandbox links */}
      <section className="bg-stone-800 text-stone-300 py-10 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-stone-500 mb-3">Developer Sandbox</p>
          <div className="flex flex-wrap gap-3">
            <a href="/api-playground" className="text-sm bg-stone-700 hover:bg-stone-600 px-4 py-2 rounded transition-colors">REST API Playground</a>
            <a href="/js-api" className="text-sm bg-stone-700 hover:bg-stone-600 px-4 py-2 rounded transition-colors">JS API Demo</a>
          </div>
        </div>
      </section>
    </div>
  );
}
