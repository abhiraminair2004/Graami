'use client';

import { useState, useEffect } from 'react';
import { 
  MessageCircle, Search, FileText, MapPin, 
  Star, ChevronRight, Globe, Mic, Shield,
  Users, TrendingUp, CheckCircle, Phone,
  BookOpen, Building2, Heart, Zap, Bell, WifiOff
} from 'lucide-react';
import Link from 'next/link';
import { getStories, api } from '@/lib/api';

const LANGUAGES = [
  { code: 'hi', name: 'हिंदी', label: 'Hindi' },
  { code: 'mr', name: 'मराठी', label: 'Marathi' },
  { code: 'ta', name: 'தமிழ்', label: 'Tamil' },
  { code: 'te', name: 'தெలుగు', label: 'Telugu' },
  { code: 'kn', name: 'ಕನ್ನಡ', label: 'Kannada' },
  { code: 'bn', name: 'বাংলা', label: 'Bengali' },
  { code: 'gu', name: 'ગુજરાતી', label: 'Gujarati' },
  { code: 'en', name: 'English', label: 'English' },
];

const SCHEME_CATEGORIES = [
  { id: 'agriculture', label: 'Agriculture', icon: '🌾', color: 'bg-green-50 text-green-700 border-green-200' },
  { id: 'housing', label: 'Housing', icon: '🏠', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'health', label: 'Health', icon: '🏥', color: 'bg-red-50 text-red-700 border-red-200' },
  { id: 'education', label: 'Education', icon: '📚', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { id: 'employment', label: 'Employment', icon: '💼', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  { id: 'social_welfare', label: 'Social Welfare', icon: '🤝', color: 'bg-pink-50 text-pink-700 border-pink-200' },
  { id: 'business', label: 'Business', icon: '🏪', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { id: 'energy', label: 'Energy', icon: '⚡', color: 'bg-teal-50 text-teal-700 border-teal-200' },
];

export default function HomePage() {
  const [stories, setStories] = useState<any[]>([]);
  const [selectedLang, setSelectedLang] = useState('hi');
  const [isOffline, setIsOffline] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // Load saved language
    const savedLang = localStorage.getItem('graami_language') || 'hi';
    setSelectedLang(savedLang);

    // Fetch success stories
    getStories().then(d => setStories(d.stories || [])).catch(() => {});

    // Fetch user profile and notification alerts
    const uid = localStorage.getItem('graami_user_id');
    if (uid) {
      api.get(`/auth/profile/${uid}`)
        .then(res => {
          if (res.data && res.data.profile_data && res.data.profile_data.notifications) {
            setNotifications(res.data.profile_data.notifications);
          }
        })
        .catch(() => {});
    }

    // Offline / Online detection
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => setIsOffline(true);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  return (
    <div className="min-h-screen bg-gov-bg">
      {/* Tricolor bar */}
      <div className="tricolor-bar" />

      {/* Offline Alert Banner */}
      {isOffline && (
        <div className="bg-red-600 text-white text-xs px-4 py-2 text-center flex items-center justify-center gap-2 shadow-sm font-semibold">
          <WifiOff className="w-4 h-4 animate-bounce" />
          <span>Offline mode active. Some services (eligibility chat, OCR verification) may be unavailable.</span>
        </div>
      )}

      {/* Government Header */}
      <header className="govt-header text-white">
        <div className="max-w-7xl mx-auto px-4">
          {/* Top bar */}
          <div className="flex items-center justify-between py-2 border-b border-blue-700 text-xs">
            <div className="flex items-center gap-4">
              <span>🇮🇳 Government of India</span>
              <span className="hidden sm:inline text-blue-200">|</span>
              <span className="hidden sm:inline text-blue-200">Ministry of Rural Development</span>
            </div>
            <div className="flex items-center gap-3">
              <a href="#" className="text-blue-200 hover:text-white">Skip to Content</a>
              <span className="text-blue-200">|</span>
              <span>A- A A+</span>
            </div>
          </div>

          {/* Main header */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🏛️</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-wide">ग्रामी | GRAAMI</h1>
                <p className="text-blue-200 text-sm">AI-Powered Government Scheme Navigator</p>
                <p className="text-blue-300 text-xs">Apka Haq, Apki Taakat — आपका हक, आपकी ताकत</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <Link href="/schemes" className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded text-sm">
                All Schemes
              </Link>
              <Link href="/tracker" className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded text-sm">
                Track Application
              </Link>
              <Link href="/chat" className="bg-gov-orange hover:bg-gov-orange-light px-4 py-2 rounded text-sm font-semibold">
                Check Eligibility →
              </Link>
            </div>
          </div>

          {/* Nav bar */}
          <nav className="flex gap-1 pb-0 overflow-x-auto">
            {['Home', 'About', 'Schemes', 'Apply', 'Track Status', 'Contact', 'Help'].map(item => (
              <a
                key={item}
                href={item === 'Schemes' ? '/schemes' : item === 'Track Status' ? '/tracker' : '#'}
                className="px-4 py-2 text-sm hover:bg-white/10 whitespace-nowrap border-b-2 border-transparent hover:border-gov-orange transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero / Main CTA */}
      <section className="bg-gradient-to-br from-gov-blue to-blue-800 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-block bg-gov-orange text-white text-xs px-3 py-1 rounded mb-3 font-medium">
                🆕 AI-Powered • 12 Languages • Zero Friction
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3 leading-tight">
                Speak Your Problem.<br />
                <span className="text-gov-orange">Get Your Entitlement.</span>
              </h2>
              <p className="text-blue-200 text-lg mb-2">
                अपनी समस्या बताइए — सही सरकारी योजना पाइए
              </p>
              <p className="text-blue-300 text-sm mb-6">
                1,700+ schemes · ₹15 lakh crore annual budget · 12 Indian languages
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/chat"
                  className="bg-gov-orange hover:bg-orange-600 text-white px-6 py-3 rounded font-semibold flex items-center gap-2"
                >
                  <Mic className="w-5 h-5" />
                  Check My Eligibility
                </Link>
                <Link
                  href="/schemes"
                  className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded font-semibold flex items-center gap-2 border border-white/30"
                >
                  <Search className="w-5 h-5" />
                  Browse Schemes
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { n: '1,700+', l: 'Government Schemes', icon: '📋' },
                  { n: '₹15L Cr', l: 'Annual Budget', icon: '💰' },
                  { n: '12', l: 'Indian Languages', icon: '🗣️' },
                  { n: '900M+', l: 'Target Citizens', icon: '👥' },
                ].map(stat => (
                  <div key={stat.n} className="bg-white/10 rounded-lg p-4 text-center">
                    <div className="text-2xl mb-1">{stat.icon}</div>
                    <div className="text-2xl font-bold text-gov-orange">{stat.n}</div>
                    <div className="text-blue-200 text-xs">{stat.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Language Selector */}
      <section className="bg-white border-b border-gov-border py-3">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 overflow-x-auto">
            <span className="text-gov-muted text-sm whitespace-nowrap flex items-center gap-1">
              <Globe className="w-4 h-4" /> Language:
            </span>
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => {
                  setSelectedLang(lang.code);
                  if (typeof window !== 'undefined') {
                    localStorage.setItem('graami_language', lang.code);
                  }
                }}
                className={`px-3 py-1 rounded border text-sm whitespace-nowrap transition-colors ${
                  selectedLang === lang.code
                    ? 'bg-gov-blue text-white border-gov-blue'
                    : 'bg-white text-gov-text border-gov-border hover:border-gov-blue'
                }`}
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Proactive notifications/seasonal alerts scheduler */}
        {notifications.length > 0 && (
          <section className="mb-6">
            <div className="govt-card p-4 border-l-4 border-l-gov-orange bg-orange-50/40 shadow-sm rounded">
              <h3 className="text-gov-blue font-bold text-sm mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-gov-orange animate-swing" />
                Active Seasonal Alerts & Scheme Nudges ({notifications.length})
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {notifications.map((n, i) => (
                  <div key={i} className="bg-white border border-orange-200 p-3 rounded text-xs shadow-inner">
                    <div className="font-bold text-gov-orange flex items-center gap-1.5">
                      <span>{n.title}</span>
                    </div>
                    <p className="text-gov-text mt-1 leading-normal">{n.message}</p>
                    <p className="text-gov-muted text-[10px] mt-2">
                      Alert sent: {new Date(n.timestamp).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Quick Access Panel — like NIC portal */}
        <section className="mb-8">
          <div className="govt-card p-4">
            <h3 className="text-gov-blue font-semibold text-lg mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-gov-orange" />
              Quick Access
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { href: '/chat', icon: '🤖', title: 'Check Eligibility', desc: 'AI-powered scheme finder', badge: 'AI' },
                { href: '/schemes', icon: '📋', title: 'All Schemes', desc: 'Browse 1,700+ schemes', badge: null },
                { href: '/tracker', icon: '📊', title: 'Track Application', desc: 'Check your status', badge: null },
                { href: '/documents', icon: '📄', title: 'Verify Document', desc: 'Check before office visit', badge: 'NEW' },
              ].map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="scheme-card govt-card p-4 text-center hover:border-gov-blue transition-all cursor-pointer block"
                >
                  <div className="text-3xl mb-2">{item.icon}</div>
                  <div className="font-semibold text-gov-text text-sm">{item.title}</div>
                  <div className="text-gov-muted text-xs mt-1">{item.desc}</div>
                  {item.badge && (
                    <span className="inline-block mt-2 text-xs bg-gov-orange text-white px-2 py-0.5 rounded">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left: Scheme Categories */}
          <div className="md:col-span-2">
            <div className="govt-card p-4 mb-6">
              <h3 className="text-gov-blue font-semibold text-lg mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-gov-orange" />
                Browse by Category
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {SCHEME_CATEGORIES.map(cat => (
                  <Link
                    key={cat.id}
                    href={`/schemes?category=${cat.id}`}
                    className={`flex flex-col items-center p-3 rounded border text-center hover:shadow-md transition-all ${cat.color}`}
                  >
                    <span className="text-2xl mb-1">{cat.icon}</span>
                    <span className="text-xs font-medium">{cat.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* How It Works */}
            <div className="govt-card p-4 mb-6">
              <h3 className="text-gov-blue font-semibold text-lg mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-gov-orange" />
                How Graami Works
              </h3>
              <div className="grid sm:grid-cols-4 gap-4">
                {[
                  { step: '1', icon: '💬', title: 'Describe your situation', desc: 'In any Indian language' },
                  { step: '2', icon: '🤖', title: 'AI finds your schemes', desc: '4–6 targeted questions' },
                  { step: '3', icon: '📋', title: 'Get exact checklist', desc: 'Documents you need' },
                  { step: '4', icon: '✅', title: 'Apply & track', desc: 'Monitor your application' },
                ].map(s => (
                  <div key={s.step} className="text-center">
                    <div className="w-10 h-10 bg-gov-blue text-white rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-2">
                      {s.step}
                    </div>
                    <div className="text-2xl mb-1">{s.icon}</div>
                    <div className="text-sm font-medium text-gov-text">{s.title}</div>
                    <div className="text-xs text-gov-muted">{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Features */}
            <div className="govt-card p-4">
              <h3 className="text-gov-blue font-semibold text-lg mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-gov-orange" />
                Key Features
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { icon: '🎙️', title: 'Voice Input', desc: 'Speak in your language — Marathi, Tamil, Hindi + 9 more' },
                  { icon: '📱', title: 'Zero Onboarding', desc: 'No sign-up required. Start immediately.' },
                  { icon: '📶', title: 'Offline Mode', desc: 'Checklist works without internet at govt office' },
                  { icon: '📸', title: 'Document Check', desc: 'Photo your Aadhaar — we verify before you go' },
                  { icon: '🏢', title: 'Find Nearest Office', desc: 'Know exactly where to go with Maps link' },
                  { icon: '❓', title: 'Rejection Explainer', desc: 'Understand why you were rejected & next steps' },
                  { icon: '🔔', title: 'Deadline Reminders', desc: 'Never miss application deadlines' },
                  { icon: '📊', title: 'Status Tracker', desc: 'Applied → Under Review → Approved → Received' },
                ].map(f => (
                  <div key={f.title} className="flex items-start gap-3 p-3 bg-gov-bg rounded">
                    <span className="text-xl">{f.icon}</span>
                    <div>
                      <div className="font-medium text-gov-text text-sm">{f.title}</div>
                      <div className="text-gov-muted text-xs">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* CTA */}
            <div className="bg-gov-blue text-white rounded p-5 text-center shadow-lg">
              <div className="text-4xl mb-2">🤖</div>
              <h4 className="font-bold text-lg mb-1">Check Your Eligibility</h4>
              <p className="text-blue-200 text-sm mb-4">
                Chat with our AI in your language. Find all schemes you qualify for in 3 minutes.
              </p>
              <Link
                href="/chat"
                className="block bg-gov-orange hover:bg-orange-600 text-white px-4 py-2 rounded font-semibold transition-colors"
              >
                Start Now — Free
              </Link>
            </div>

            {/* Success Stories */}
            <div className="govt-card p-4">
              <h4 className="font-semibold text-gov-blue mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-gov-orange" />
                Success Stories
              </h4>
              {stories.length === 0 ? (
                <div className="text-gov-muted text-sm text-center py-4">Loading stories...</div>
              ) : (
                <div className="space-y-3">
                  {stories.slice(0, 3).map((story, i) => (
                    <div key={i} className="bg-green-50 border border-green-200 rounded p-3">
                      <div className="flex items-start gap-2">
                        <span className="text-xl">✅</span>
                        <div>
                          <p className="text-sm text-gov-text leading-snug">{story.story_text}</p>
                          <p className="text-[10px] text-gov-muted mt-1.5">
                            {story.scheme_name} · {story.district_name}, {story.state}
                          </p>
                          {story.benefit_amount && (
                            <span className="text-[10px] font-bold text-green-700 bg-green-100/50 px-2 py-0.5 rounded mt-1 inline-block">
                              {story.benefit_amount} received
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Helpline */}
            <div className="govt-card p-4">
              <h4 className="font-semibold text-gov-blue mb-3 flex items-center gap-2">
                <Phone className="w-4 h-4 text-gov-orange" />
                Helpline Numbers
              </h4>
              <div className="space-y-2 text-sm">
                {[
                  { name: 'PM-KISAN', number: '155261' },
                  { name: 'Ayushman Bharat', number: '14555' },
                  { name: 'PM Awas Yojana', number: '1800-11-6446' },
                  { name: 'General Grievance', number: '1800-11-0001' },
                ].map(h => (
                  <div key={h.name} className="flex justify-between items-center py-1 border-b border-gov-border last:border-0">
                    <span className="text-gov-muted">{h.name}</span>
                    <a href={`tel:${h.number}`} className="font-semibold text-gov-blue hover:underline">
                      {h.number}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Important Links */}
            <div className="govt-card p-4">
              <h4 className="font-semibold text-gov-blue mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gov-orange" />
                Important Links
              </h4>
              <div className="space-y-1">
                {[
                  { name: 'MyScheme Portal', url: 'https://myscheme.gov.in' },
                  { name: 'PM-KISAN', url: 'https://pmkisan.gov.in' },
                  { name: 'Ayushman Bharat', url: 'https://pmjay.gov.in' },
                  { name: 'Scholarships', url: 'https://scholarships.gov.in' },
                  { name: 'UMANG App', url: 'https://web.umang.gov.in' },
                ].map(link => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-gov-blue hover:underline py-1"
                  >
                    <ChevronRight className="w-3 h-3" />
                    {link.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gov-blue text-white mt-8">
        <div className="tricolor-bar" />
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <div>
              <h5 className="font-bold mb-2">About Graami</h5>
              <p className="text-blue-200 text-sm leading-relaxed">
                AI-powered government scheme navigator helping 900M+ Indians access their rightful entitlements.
              </p>
            </div>
            {[
              { title: 'Quick Links', links: ['Home', 'All Schemes', 'Check Eligibility', 'Track Status'] },
              { title: 'Resources', links: ['Document Checklist', 'Helpline Numbers', 'Find Offices', 'FAQs'] },
              { title: 'Connect', links: ['WhatsApp Chat', 'SMS Service', 'Feedback', 'Report Issue'] },
            ].map(col => (
              <div key={col.title}>
                <h5 className="font-bold mb-2">{col.title}</h5>
                <ul className="space-y-1">
                  {col.links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-blue-200 text-sm hover:text-white transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-blue-700 pt-4 text-center text-blue-300 text-xs">
            © 2025 Graami — Government Scheme Navigator | 
            Content is informational. For official applications, visit scheme portals. |
            Powered by AI for India's citizens.
          </div>
        </div>
      </footer>
    </div>
  );
}
