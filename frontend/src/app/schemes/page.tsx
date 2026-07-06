'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ExternalLink, Volume2 } from 'lucide-react';
import Link from 'next/link';
import { getSchemes } from '@/lib/api';
import SchemeCard from '@/components/SchemeCard';

const CATEGORIES = [
  { id: '', label: 'All Schemes' },
  { id: 'agriculture', label: '🌾 Agriculture' },
  { id: 'housing', label: '🏠 Housing' },
  { id: 'health', label: '🏥 Health' },
  { id: 'education', label: '📚 Education' },
  { id: 'employment', label: '💼 Employment' },
  { id: 'social_welfare', label: '🤝 Social Welfare' },
  { id: 'business', label: '🏪 Business / Loan' },
  { id: 'energy', label: '⚡ Energy' },
  { id: 'financial_inclusion', label: '🏦 Financial' },
  { id: 'skill_development', label: '🎓 Skill Dev' },
];

export default function SchemesPage() {
  const [schemes, setSchemes] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getSchemes(category || undefined, search || undefined)
      .then(d => { setSchemes(d.schemes || []); setFiltered(d.schemes || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(schemes); return; }
    const s = search.toLowerCase();
    setFiltered(schemes.filter(sc =>
      sc.name.toLowerCase().includes(s) ||
      (sc.description || '').toLowerCase().includes(s) ||
      (sc.tags || []).some((t: string) => t.toLowerCase().includes(s))
    ));
  }, [search, schemes]);

  return (
    <div className="min-h-screen bg-gov-bg">
      <div className="tricolor-bar" />
      <header className="govt-header text-white py-3 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-80"><ChevronLeft className="w-5 h-5" /></Link>
            <div>
              <div className="font-bold">All Government Schemes</div>
              <div className="text-blue-200 text-xs">सभी सरकारी योजनाएं</div>
            </div>
          </div>
          <Link href="/chat" className="bg-gov-orange px-3 py-1.5 rounded text-sm font-semibold">
            Check Eligibility →
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-4">
        {/* Search bar */}
        <div className="govt-card p-4 mb-4">
          <div className="flex gap-3 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gov-muted" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search schemes — PM-KISAN, widow pension, housing..."
                className="w-full pl-9 pr-3 py-2 border border-gov-border rounded text-sm focus:outline-none focus:border-gov-blue"
              />
            </div>
            <div className="text-gov-muted text-sm">{filtered.length} schemes</div>
          </div>
        </div>

        {/* Category filter */}
        <div className="govt-card p-3 mb-4 overflow-x-auto">
          <div className="flex gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 rounded text-xs whitespace-nowrap font-medium border transition-colors ${
                  category === cat.id
                    ? 'bg-gov-blue text-white border-gov-blue'
                    : 'bg-white text-gov-text border-gov-border hover:border-gov-blue'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12 text-gov-muted">
            <div className="text-4xl mb-3">⏳</div>
            <div>Loading schemes...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🔍</div>
            <div className="text-gov-muted">No schemes found. Try a different search or category.</div>
            <Link href="/chat" className="mt-4 inline-block bg-gov-blue text-white px-4 py-2 rounded text-sm">
              Use AI to Find Your Schemes
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((scheme, i) => (
              <SchemeCard key={scheme.id || i} scheme={scheme} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
