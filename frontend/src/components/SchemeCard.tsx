'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, MapPin, Share2, CheckSquare, Volume2 } from 'lucide-react';
import Link from 'next/link';

interface SchemeCardProps {
  scheme: any;
  language?: string;
  onApply?: (scheme: any) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  agriculture: 'bg-green-100 text-green-700',
  housing: 'bg-blue-100 text-blue-700',
  health: 'bg-red-100 text-red-700',
  education: 'bg-purple-100 text-purple-700',
  employment: 'bg-yellow-100 text-yellow-700',
  social_welfare: 'bg-pink-100 text-pink-700',
  business: 'bg-orange-100 text-orange-700',
  energy: 'bg-teal-100 text-teal-700',
  financial_inclusion: 'bg-indigo-100 text-indigo-700',
  skill_development: 'bg-cyan-100 text-cyan-700',
};

export default function SchemeCard({ scheme, language = 'en', onApply }: SchemeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const catColor = CATEGORY_COLORS[scheme.category] || 'bg-gray-100 text-gray-700';

  const handleShare = () => {
    let text = `🏛️ *${scheme.name}*\n\n💰 Benefit: ${scheme.benefit_amount}\n\n📋 Documents Needed:\n`;
    const docs = scheme.required_documents || [];
    docs.slice(0, 4).forEach((doc: string) => {
      text += `- ${doc}\n`;
    });
    
    if (scheme.nearest_office) {
      text += `\n🏢 *Nearest Office to Submit:* ${scheme.nearest_office.office_name}\n📍 Address: ${scheme.nearest_office.address}`;
      if (scheme.nearest_office.maps_url) {
        text += `\n🗺️ Google Maps: ${scheme.nearest_office.maps_url}`;
      }
    }
    
    text += `\n\n🔗 Apply: ${scheme.website || 'Visit Graami app'}`;

    if (navigator.share) {
      navigator.share({ title: scheme.name, text });
    } else {
      const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = { hi: 'hi-IN', mr: 'mr-IN', ta: 'ta-IN', en: 'en-IN' };
      u.lang = langMap[language] || 'hi-IN';
      speechSynthesis.speak(u);
    }
  };

  return (
    <div className="govt-card scheme-card transition-all shadow-sm rounded border-gov-border hover:shadow-md bg-white">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${catColor}`}>
                {(scheme.category || '').replace('_', ' ')}
              </span>
              {scheme.match_score > 3 && (
                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold">
                  ✓ Strong Match
                </span>
              )}
            </div>
            <h4 className="font-semibold text-gov-text text-sm leading-snug">
              {scheme.name}
            </h4>
            {scheme.name_hindi && (
              <p className="text-gov-muted text-xs mt-0.5 font-medium">{scheme.name_hindi}</p>
            )}
          </div>
          <button
            onClick={() => speak(`${scheme.name}. Benefit is ${scheme.benefit_amount}`)}
            className="text-gov-muted hover:text-gov-blue p-1.5 flex-shrink-0 transition-colors"
            title="Read aloud"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Benefit highlight */}
        <div className="mt-2.5 bg-gov-blue/5 border border-gov-blue/20 rounded p-2.5">
          <div className="grid grid-cols-3 gap-2 text-left">
            <div>
              <div className="text-[10px] text-gov-muted uppercase font-bold">Benefit</div>
              <div className="font-bold text-gov-blue text-xs mt-0.5 leading-tight">{scheme.benefit_amount}</div>
            </div>
            <div>
              <div className="text-[10px] text-gov-muted uppercase font-bold">Ministry</div>
              <div className="text-[10px] text-gov-text mt-0.5 font-semibold leading-tight">{scheme.ministry}</div>
            </div>
            <div>
              <div className="text-[10px] text-gov-muted uppercase font-bold">Deadline</div>
              <div className="text-[10px] text-gov-text mt-0.5 font-semibold leading-tight">{scheme.deadline || 'Ongoing'}</div>
            </div>
          </div>
        </div>

        {/* Quick doc count */}
        {scheme.required_documents?.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1 text-[11px] text-gov-muted font-medium">
            <CheckSquare className="w-3.5 h-3.5" />
            {scheme.required_documents.length} documents required for submission
          </div>
        )}
      </div>

      {/* Expandable details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-gov-border pt-3 space-y-3 bg-gov-bg/10">
          {scheme.description && (
            <p className="text-xs text-gov-text leading-relaxed">{scheme.description}</p>
          )}

          {/* Eligibility */}
          {scheme.eligibility_criteria?.length > 0 && (
            <div>
              <h5 className="text-[11px] font-bold text-gov-blue uppercase tracking-wide mb-1">📋 Eligibility Criteria</h5>
              <ul className="space-y-1">
                {scheme.eligibility_criteria.map((c: string, i: number) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-gov-text leading-tight">
                    <span className="text-green-600 font-bold flex-shrink-0">✓</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Documents */}
          {scheme.required_documents?.length > 0 && (
            <div>
              <h5 className="text-[11px] font-bold text-gov-blue uppercase tracking-wide mb-1.5">📄 Documents Required</h5>
              <div className="grid grid-cols-2 gap-1.5">
                {scheme.required_documents.map((doc: string, i: number) => (
                  <div key={i} className="flex items-center gap-1 text-xs bg-white border border-gov-border px-2 py-1 rounded shadow-sm">
                    <Volume2
                      className="w-3 h-3 text-gov-muted cursor-pointer hover:text-gov-blue transition-colors flex-shrink-0"
                      onClick={() => speak(doc)}
                    />
                    <span className="truncate">{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* How to apply */}
          {scheme.application_process && (
            <div>
              <h5 className="text-[11px] font-bold text-gov-blue uppercase tracking-wide mb-1">📝 How to Apply</h5>
              <p className="text-xs text-gov-text leading-relaxed">{scheme.application_process}</p>
            </div>
          )}

          {/* Nearest government office */}
          {scheme.nearest_office && (
            <div className="bg-blue-50 border border-blue-200 rounded p-2.5 shadow-sm">
              <div className="flex items-start gap-2 text-xs">
                <MapPin className="w-4 h-4 text-gov-blue flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-gov-blue">🏢 Nearest Office for Verification</div>
                  <div className="font-semibold text-gov-text mt-0.5">{scheme.nearest_office.office_name}</div>
                  <p className="text-gov-muted text-[10px] mt-0.5 leading-normal">{scheme.nearest_office.address}</p>
                  {scheme.nearest_office.phone && (
                    <p className="text-[10px] text-gov-muted mt-0.5">Phone: {scheme.nearest_office.phone}</p>
                  )}
                  {scheme.nearest_office.timing && (
                    <p className="text-[10px] text-gov-muted mt-0.5">Timing: {scheme.nearest_office.timing}</p>
                  )}
                  {scheme.nearest_office.maps_url && (
                    <a
                      href={scheme.nearest_office.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gov-blue font-bold hover:underline block mt-1.5 text-[10px]"
                    >
                      Open in Google Maps →
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-gov-border bg-gov-bg/30 rounded-b">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-gov-blue hover:underline font-semibold"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? 'Show Less' : 'View Details & Offices'}
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-1 text-xs text-gov-muted hover:text-gov-blue font-semibold border border-gov-border bg-white rounded px-2.5 py-1 transition-all hover:shadow-sm"
            title="Share on WhatsApp"
          >
            <Share2 className="w-3 h-3" />
            {copied ? 'Shared!' : 'Share'}
          </button>
          {scheme.website && (
            <a
              href={scheme.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs bg-gov-blue text-white px-2.5 py-1 rounded hover:bg-gov-blue-light font-semibold shadow-sm transition-colors"
            >
              Apply <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
