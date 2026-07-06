'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, MapPin, Phone, Clock, ExternalLink, Search } from 'lucide-react';
import Link from 'next/link';
import { getOffices } from '@/lib/api';

const DISTRICTS = [
  { code: 'MH001', name: 'Nashik', state: 'Maharashtra' },
  { code: 'MH002', name: 'Pune', state: 'Maharashtra' },
  { code: 'UP001', name: 'Lucknow', state: 'Uttar Pradesh' },
  { code: 'BR001', name: 'Patna', state: 'Bihar' },
  { code: 'OD001', name: 'Bhubaneswar', state: 'Odisha' },
  { code: 'TN001', name: 'Chennai', state: 'Tamil Nadu' },
];

const CATEGORIES = [
  { id: '', label: 'All Departments' },
  { id: 'agriculture', label: '🌾 Agriculture' },
  { id: 'housing', label: '🏠 Housing' },
  { id: 'health', label: '🏥 Health' },
  { id: 'education', label: '📚 Education' },
  { id: 'social_welfare', label: '🤝 Social Welfare' },
];

export default function OfficesPage() {
  const [offices, setOffices] = useState<any[]>([]);
  const [districtCode, setDistrictCode] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOffices();
  }, [districtCode, category]);

  const loadOffices = async () => {
    setLoading(true);
    try {
      const data = await getOffices(districtCode || undefined, category || undefined);
      setOffices(data.offices || []);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gov-bg">
      <div className="tricolor-bar" />
      <header className="govt-header text-white py-3 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-80"><ChevronLeft className="w-5 h-5" /></Link>
            <div>
              <div className="font-bold">Find Government Offices</div>
              <div className="text-blue-200 text-xs">नजदीकी सरकारी कार्यालय खोजें</div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Filters */}
        <div className="govt-card p-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gov-blue block mb-1">Select District</label>
              <select
                value={districtCode}
                onChange={e => setDistrictCode(e.target.value)}
                className="w-full border border-gov-border rounded px-3 py-2 text-sm focus:outline-none focus:border-gov-blue"
              >
                <option value="">All Districts</option>
                {DISTRICTS.map(d => (
                  <option key={d.code} value={d.code}>{d.name}, {d.state}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gov-blue block mb-1">Department / Scheme Type</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full border border-gov-border rounded px-3 py-2 text-sm focus:outline-none focus:border-gov-blue"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Info box */}
        <div className="bg-gov-orange/10 border border-orange-200 rounded p-3 flex items-start gap-2">
          <MapPin className="w-5 h-5 text-gov-orange flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gov-text">
            Select your district to find the exact government office where you need to submit your application.
            We show offices for all scheme categories in your area.
          </p>
        </div>

        {/* Offices list */}
        {loading ? (
          <div className="text-center py-8 text-gov-muted">Loading offices...</div>
        ) : offices.length === 0 ? (
          <div className="govt-card p-8 text-center">
            <MapPin className="w-12 h-12 text-gov-muted mx-auto mb-3" />
            <p className="text-gov-muted">No offices found for selected filters.</p>
            <p className="text-gov-muted text-sm mt-1">Try selecting a different district or department.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {offices.map((office, i) => (
              <div key={i} className="govt-card p-4 scheme-card transition-all">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gov-blue rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gov-text text-sm">{office.office_name}</h4>
                    <span className="text-xs bg-blue-50 text-gov-blue px-2 py-0.5 rounded mt-1 inline-block">
                      {(office.scheme_category || '').replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-2 text-xs text-gov-text">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gov-muted flex-shrink-0 mt-0.5" />
                    <span>{office.address}</span>
                  </div>
                  {office.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-gov-muted" />
                      <a href={`tel:${office.phone}`} className="text-gov-blue hover:underline">{office.phone}</a>
                    </div>
                  )}
                  {office.timing && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gov-muted" />
                      <span>{office.timing}</span>
                    </div>
                  )}
                </div>

                {office.maps_url && (
                  <a
                    href={office.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center justify-center gap-1 bg-gov-blue text-white text-xs px-3 py-2 rounded hover:bg-gov-blue-light w-full"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Google Maps
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Instructions */}
        <div className="govt-card p-4">
          <h4 className="font-semibold text-gov-blue text-sm mb-2">📋 Before You Visit</h4>
          <ul className="space-y-1 text-xs text-gov-text">
            {[
              'Download your document checklist from the Eligibility Checker first',
              'Verify all your documents using the Document Verification feature',
              'Carry both original documents and photocopies',
              'Visit during working hours (usually 10 AM – 5 PM, Mon–Sat)',
              'Bring your Aadhaar card as mandatory ID proof',
            ].map((t, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-gov-green font-bold flex-shrink-0">✓</span> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
