'use client';

import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, RefreshCw, Download, Volume2, ChevronLeft, Info, AlertTriangle, ShieldAlert, CheckCircle, WifiOff } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { sendMessage, clearSession, generateChecklistPDF, createGuestSession, upgradeGuestSession } from '@/lib/api';
import SchemeCard from '@/components/SchemeCard';

const LANGUAGES = [
  { code: 'hi', name: 'हिंदी' },
  { code: 'mr', name: 'मराठी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'தெలుగు' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'gu', name: 'ગુજ.' },
  { code: 'en', name: 'English' },
];

interface Message {
  role: 'user' | 'assistant';
  content: string;
  schemes?: any[];
  timestamp?: Date;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(true);
  const [language, setLanguage] = useState('hi');
  const [isLoading, setIsLoading] = useState(false);
  const [matchedSchemes, setMatchedSchemes] = useState<any[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isHelperMode, setIsHelperMode] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isLowData, setIsLowData] = useState(false);

  // Soft upgrade form states
  const [upgradeName, setUpgradeName] = useState('');
  const [upgradePhone, setUpgradePhone] = useState('');
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Load configuration and session
  useEffect(() => {
    const savedSession = localStorage.getItem('graami_session');
    const savedLang = localStorage.getItem('graami_language') || 'hi';
    const savedUserId = localStorage.getItem('graami_user_id');
    const savedIsGuest = localStorage.getItem('graami_is_guest') !== 'false';
    const savedLowData = localStorage.getItem('graami_low_data') === 'true';

    setLanguage(savedLang);
    setIsGuest(savedIsGuest);
    setIsLowData(savedLowData);

    if (savedUserId) {
      setUserId(savedUserId);
    } else {
      // Initialize guest session if no user exists
      createGuestSession(savedLang)
        .then((data) => {
          setUserId(data.user_id);
          localStorage.setItem('graami_user_id', data.user_id);
          localStorage.setItem('graami_is_guest', 'true');
        })
        .catch(() => {});
    }

    if (savedSession) {
      setSessionId(savedSession);
    }

    // Offline / Online monitoring
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => {
        setIsOffline(true);
        loadOfflineChecklist();
      };
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      // Check network quality (effectiveType: '2g' triggers low-data)
      const conn = (navigator as any).connection;
      if (conn && (conn.effectiveType === '2g' || conn.saveData)) {
        setIsLowData(true);
        localStorage.setItem('graami_low_data', 'true');
      }

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  // Run welcome message setup once language is initialized
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessages: Record<string, string> = {
        hi: "नमस्ते! मैं ग्रामी हूँ — आपका सरकारी योजना सहायक। \n\nअपनी स्थिति के बारे में बताइए जैसे: 'मैं किसान हूँ', 'मेरे पति का निधन हो गया', 'मुझे घर की जरूरत है', आदि।\n\nमैं आपके लिए सही सरकारी योजनाएं ढूंढूंगा। 🙏",
        mr: "नमस्कार! मी ग्रामी आहे — तुमचा शासकीय योजना सहाय्यक.\n\nतुमची परिस्थिती सांगा: 'मी शेतकरी आहे', 'माझ्या पतीचे निधन झाले', 'मला घर हवे आहे'...\n\nमी तुमच्यासाठी योग्य सरकारी योजना शोधेन. 🙏",
        ta: "வணக்கம்! நான் கிராமி — உங்கள் அரசு திட்ட உதவியாளர்.\n\nஉங்கள் நிலைமையை சொல்லுங்கள்: 'நான் விவசாயி', 'என் கணவர் இறந்துவிட்டார்', 'எனக்கு வீடு வேண்டும்'...\n\nநான் உங்களுக்கு சரியான அரசு திட்டங்களை கண்டுபிடிப்பேன். 🙏",
        en: "Hello! I'm Graami — your government scheme navigator.\n\nTell me about your situation: 'I am a farmer', 'My husband passed away', 'I need housing help'...\n\nI'll find all government schemes you qualify for. 🙏",
      };
      const welcome = welcomeMessages[language] || welcomeMessages['hi'];
      setMessages([{ role: 'assistant', content: welcome, timestamp: new Date() }]);
    }
  }, [language, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadOfflineChecklist = async () => {
    try {
      if ('indexedDB' in window) {
        const request = indexedDB.open('graami_offline', 1);
        request.onsuccess = (e: any) => {
          const db = e.target.result;
          if (db.objectStoreNames.contains('checklists')) {
            const tx = db.transaction('checklists', 'readonly');
            const store = tx.objectStore('checklists');
            const getReq = store.get('latest');
            getReq.onsuccess = () => {
              if (getReq.result && getReq.result.schemes) {
                setMatchedSchemes(getReq.result.schemes);
                const savedTime = new Date(getReq.result.savedAt).toLocaleDateString('en-IN');
                setMessages((prev) => [
                  ...prev,
                  {
                    role: 'assistant',
                    content: `📴 Offline Mode Active. Loaded last saved scheme recommendations from ${savedTime}.`,
                    schemes: getReq.result.schemes,
                    timestamp: new Date(),
                  },
                ]);
              }
            };
          }
        };
      }
    } catch {}
  };

  const handleSend = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    setInput('');
    setIsLoading(true);

    const userMessage: Message = { role: 'user', content: msg, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const result = await sendMessage(msg, sessionId, language, isHelperMode, userId);

      if (result.session_id) {
        setSessionId(result.session_id);
        localStorage.setItem('graami_session', result.session_id);
      }

      const aiMessage: Message = {
        role: 'assistant',
        content: result.message,
        schemes: result.schemes?.length > 0 ? result.schemes : undefined,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      // Auto-TTS if not in 2G low-data mode
      if (!isLowData) {
        speak(result.message);
      }

      if (result.schemes?.length > 0) {
        setMatchedSchemes(result.schemes);
        saveOffline(result.schemes);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            language === 'hi'
              ? 'क्षमा करें, कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।'
              : 'Sorry, something went wrong. Please try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendAudio = async (audioBlob: Blob) => {
    setIsLoading(true);
    const userMessage: Message = { role: 'user', content: '🎙️ [Processing Voice Input...]', timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice.wav');
      formData.append('language', language);
      formData.append('is_helper_mode', isHelperMode ? 'true' : 'false');
      if (sessionId) formData.append('session_id', sessionId);
      if (userId) formData.append('user_id', userId);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await axios.post(`${API_URL}/api/chat/message`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = res.data;
      if (result.session_id) {
        setSessionId(result.session_id);
        localStorage.setItem('graami_session', result.session_id);
      }

      // Update the user voice input message with transcribed text
      if (result.transcribed_text) {
        setMessages((prev) =>
          prev.map((m, idx) =>
            idx === prev.length - 1 ? { ...m, content: `🎙️ ${result.transcribed_text}` } : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m, idx) =>
            idx === prev.length - 1 ? { ...m, content: `🎙️ Voice message sent` } : m
          )
        );
      }

      const aiMessage: Message = {
        role: 'assistant',
        content: result.message,
        schemes: result.schemes?.length > 0 ? result.schemes : undefined,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      if (!isLowData) {
        speak(result.message);
      }

      if (result.schemes?.length > 0) {
        setMatchedSchemes(result.schemes);
        saveOffline(result.schemes);
      }
    } catch (error) {
      setMessages((prev) =>
        prev.map((m, idx) =>
          idx === prev.length - 1
            ? { ...m, content: '🎙️ Voice message failed to transcribe.' }
            : m
        )
      );
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I could not process your voice audio. Please try typing or speak clearly.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveOffline = async (schemes: any[]) => {
    try {
      if ('indexedDB' in window) {
        const request = indexedDB.open('graami_offline', 1);
        request.onupgradeneeded = (e: any) => {
          e.target.result.createObjectStore('checklists', { keyPath: 'id' });
        };
        request.onsuccess = (e: any) => {
          const db = e.target.result;
          const tx = db.transaction('checklists', 'readwrite');
          tx.objectStore('checklists').put({
            id: 'latest',
            schemes,
            savedAt: new Date().toISOString(),
          });
        };
      }
    } catch {}
  };

  const handleReset = async () => {
    if (sessionId) {
      await clearSession(sessionId).catch(() => {});
    }
    setMessages([]);
    setMatchedSchemes([]);
    setSessionId(null);
    localStorage.removeItem('graami_session');

    const welcomeMsg: Record<string, string> = {
      hi: 'नमस्ते! नई बातचीत शुरू करते हैं। अपनी स्थिति क्या है?',
      en: "Hello! Let's start fresh. Tell me about your situation.",
    };
    setMessages([
      { role: 'assistant', content: welcomeMsg[language] || welcomeMsg['hi'], timestamp: new Date() },
    ]);
  };

  const handleDownloadPDF = async () => {
    if (matchedSchemes.length === 0) return;
    setPdfLoading(true);
    try {
      const blob = await generateChecklistPDF('Citizen', matchedSchemes, language);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'graami-scheme-checklist.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('PDF download failed. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel(); // Stop any active speech
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = {
        hi: 'hi-IN',
        mr: 'mr-IN',
        ta: 'ta-IN',
        te: 'te-IN',
        kn: 'kn-IN',
        bn: 'bn-IN',
        gu: 'gu-IN',
        en: 'en-IN',
      };
      utterance.lang = langMap[language] || 'hi-IN';
      speechSynthesis.speak(utterance);
    }
  };

  const handleVoiceRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const options = { mimeType: 'audio/webm' }; // webm works in most modern browsers
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        handleSendAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch {
      alert('Microphone access is required for voice input.');
    }
  };

  const handleUpgradeAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upgradePhone.trim() || !upgradeName.trim() || !sessionId) return;
    setUpgradeLoading(true);
    try {
      const data = await upgradeGuestSession(sessionId, upgradePhone, upgradeName);
      setIsGuest(false);
      localStorage.setItem('graami_is_guest', 'false');
      localStorage.setItem('graami_token', data.token);
      if (data.user_id) {
        setUserId(data.user_id);
        localStorage.setItem('graami_user_id', data.user_id);
      }
      setUpgradeSuccess(true);
    } catch {
      alert('Failed to upgrade account. Please try again.');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const SUGGESTIONS: Record<string, string[]> = {
    hi: ['मैं किसान हूँ', 'मैं विधवा हूँ', 'मुझे घर चाहिए', 'मैं छात्र हूँ', 'मैं मजदूर हूँ'],
    mr: ['मी शेतकरी आहे', 'मी विधवा आहे', 'मला घर हवे', 'मी विद्यार्थी आहे'],
    en: ['I am a farmer', 'I am a widow', 'I need housing', 'I am a student', 'I am a daily wage worker'],
    ta: ['நான் விவசாயி', 'நான் விதவை', 'எனக்கு வீடு வேண்டும்', 'நான் மாணவர்'],
  };
  const suggestions = SUGGESTIONS[language] || SUGGESTIONS['en'];

  return (
    <div className="min-h-screen bg-gov-bg flex flex-col">
      {/* Tricolor bar */}
      <div className="tricolor-bar" />

      {/* Header */}
      <header className="govt-header text-white py-3 px-4 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-80">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-sm">🏛️</span>
            </div>
            <div>
              <div className="font-bold text-sm">Graami — Eligibility Navigator</div>
              <div className="text-blue-200 text-xs">योजना पात्रता जाँच सहायक</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const nextVal = !isLowData;
                setIsLowData(nextVal);
                localStorage.setItem('graami_low_data', nextVal ? 'true' : 'false');
              }}
              className={`text-xs px-2 py-1 rounded border transition-colors ${
                isLowData ? 'bg-gov-green border-green-400 text-white' : 'bg-white/10 border-white/30 text-blue-100'
              }`}
              title="Low data mode: Disables auto-TTS speech on reply"
            >
              {isLowData ? '⚡ Low-Data: ON' : '📶 2G Mode'}
            </button>
            <button
              onClick={() => setIsHelperMode(!isHelperMode)}
              className={`text-xs px-2 py-1 rounded border transition-colors ${
                isHelperMode ? 'bg-gov-orange border-orange-400 text-white font-semibold' : 'bg-white/10 border-white/30 text-blue-100'
              }`}
              title="Helper mode: NGO worker assisting a beneficiary"
            >
              {isHelperMode ? '👥 Helper' : '👤 Self'}
            </button>
            <button onClick={handleReset} className="p-1.5 bg-white/10 rounded hover:bg-white/20" title="Start over">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Offline banner */}
      {isOffline && (
        <div className="bg-red-600 text-white text-xs px-4 py-2 text-center flex items-center justify-center gap-2 shadow-sm font-semibold">
          <WifiOff className="w-4 h-4 animate-bounce" />
          <span>Offline mode active. You are viewing cached scheme information.</span>
        </div>
      )}

      {/* Language selector */}
      <div className="bg-white border-b border-gov-border px-4 py-2 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center gap-2 overflow-x-auto">
          <span className="text-gov-muted text-xs font-semibold whitespace-nowrap">Language:</span>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code);
                localStorage.setItem('graami_language', lang.code);
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap border transition-all ${
                language === lang.code
                  ? 'bg-gov-blue text-white border-gov-blue shadow-sm'
                  : 'border-gov-border text-gov-muted hover:border-gov-blue hover:bg-gov-bg'
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>

      {/* Info banner */}
      {isHelperMode && (
        <div className="bg-gov-orange/10 border-b border-orange-200 px-4 py-2">
          <div className="max-w-4xl mx-auto flex items-center gap-2 text-orange-800 text-xs font-medium">
            <Info className="w-4 h-4 text-gov-orange flex-shrink-0" />
            <span>Helper Mode Active: NGOs assisting illiterate or elderly citizens. AI will adjust and direct questions to you.</span>
          </div>
        </div>
      )}

      {/* Chat messages */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-gov-blue rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-1 shadow-sm">
                  <span className="text-xs text-white font-bold">ग</span>
                </div>
              )}
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                <div
                  className={`p-3 text-sm whitespace-pre-wrap shadow-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'chat-user text-white'
                      : 'chat-ai text-gov-text border border-gov-border bg-white'
                  }`}
                >
                  {msg.content}
                  {msg.role === 'assistant' && (
                    <button
                      onClick={() => speak(msg.content)}
                      className="ml-2 inline-block opacity-40 hover:opacity-100 transition-opacity"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5 inline mb-0.5" />
                    </button>
                  )}
                </div>

                {/* Schemes results */}
                {msg.schemes && msg.schemes.length > 0 && (
                  <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="text-xs font-bold text-gov-green bg-green-50 border border-green-200 px-3 py-1 rounded">
                        ✓ {msg.schemes.length} Matched Schemes Found
                      </div>
                      <button
                        onClick={handleDownloadPDF}
                        disabled={pdfLoading}
                        className="flex items-center gap-1.5 text-xs bg-gov-blue text-white px-3 py-1.5 rounded hover:bg-gov-blue-light disabled:opacity-50 font-medium shadow-sm transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {pdfLoading ? 'Generating PDF...' : 'Download Checklist PDF'}
                      </button>
                    </div>
                    
                    <div className="grid gap-3">
                      {msg.schemes.map((scheme: any, j: number) => (
                        <SchemeCard key={j} scheme={scheme} language={language} />
                      ))}
                    </div>

                    {/* Soft upgrade prompt for Guest user */}
                    {isGuest && !upgradeSuccess && (
                      <div className="govt-card p-4 border-gov-orange/30 bg-orange-50/50 mt-4 rounded shadow-sm">
                        <div className="flex items-start gap-3">
                          <ShieldAlert className="w-6 h-6 text-gov-orange flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <h4 className="font-bold text-gov-blue text-sm">Save your checklist permanently?</h4>
                            <p className="text-xs text-gov-muted mt-1 leading-normal">
                              You are currently in a Guest Session. Link your phone number to track your application status, receive automated WhatsApp updates, and save your results.
                            </p>
                            
                            <form onSubmit={handleUpgradeAccount} className="mt-3 grid sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={upgradeName}
                                onChange={(e) => setUpgradeName(e.target.value)}
                                placeholder="Your Name"
                                required
                                className="border border-gov-border rounded px-3 py-1.5 text-xs focus:outline-none focus:border-gov-blue bg-white"
                              />
                              <input
                                type="tel"
                                value={upgradePhone}
                                onChange={(e) => setUpgradePhone(e.target.value)}
                                placeholder="Phone Number (10 digit)"
                                pattern="[6-9][0-9]{9}"
                                required
                                className="border border-gov-border rounded px-3 py-1.5 text-xs focus:outline-none focus:border-gov-blue bg-white"
                              />
                              <button
                                type="submit"
                                disabled={upgradeLoading}
                                className="bg-gov-orange text-white text-xs font-semibold px-4 py-1.5 rounded hover:bg-orange-600 disabled:opacity-50 transition-colors shadow-sm"
                              >
                                {upgradeLoading ? 'Saving...' : 'Link Account'}
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    )}

                    {upgradeSuccess && (
                      <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-3 rounded flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-gov-green" />
                        <span>Account linked successfully! Your schemes and checklist are now saved.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 bg-gov-blue rounded-full flex items-center justify-center mr-2 shadow-sm">
                <span className="text-xs text-white font-bold">ग</span>
              </div>
              <div className="chat-ai p-3 border border-gov-border bg-white rounded-lg">
                <div className="flex gap-1.5 items-center">
                  {[0, 1, 2].map((d) => (
                    <div key={d} className={`w-2.5 h-2.5 bg-gov-muted rounded-full typing-dot`} />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Suggestion chips */}
      {messages.length <= 2 && (
        <div className="px-4 py-2 bg-white border-t border-gov-border overflow-x-auto shadow-inner">
          <div className="max-w-4xl mx-auto flex gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s)}
                className="whitespace-nowrap px-4 py-1.5 bg-blue-50 text-gov-blue text-xs font-semibold rounded-full border border-blue-200 hover:bg-gov-blue hover:text-white transition-all shadow-sm"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="bg-white border-t border-gov-border px-4 py-3 shadow-md">
        <div className="max-w-4xl mx-auto flex gap-2 items-end">
          <button
            onClick={handleVoiceRecord}
            disabled={isOffline}
            className={`p-3 rounded-full flex-shrink-0 transition-all border ${
              isRecording
                ? 'bg-red-500 border-red-600 text-white animate-pulse'
                : 'bg-gov-bg border-gov-border text-gov-blue hover:bg-blue-50'
            } disabled:opacity-40`}
            title={isRecording ? 'Stop recording' : 'Voice search (Any Indian Language)'}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              isOffline
                ? 'You are offline — cannot chat...'
                : language === 'hi'
                ? 'अपनी स्थिति या समस्या यहाँ लिखें...'
                : language === 'mr'
                ? 'तुमची समस्या इथे लिहा...'
                : language === 'ta'
                ? 'உங்கள் பிரச்னையை இங்கே எழுதுங்கள்...'
                : 'Type your situation here...'
            }
            disabled={isOffline}
            className="flex-1 border border-gov-border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-gov-blue min-h-[44px] max-h-32 bg-white text-gov-text"
            rows={1}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading || isOffline}
            className="p-3 bg-gov-blue text-white rounded-full hover:bg-gov-blue-light disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 shadow-sm"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        {/* Ask again differently & help text */}
        <div className="max-w-4xl mx-auto mt-2 flex justify-between items-center text-xs text-gov-muted">
          <span>🔒 All data is secured in accordance with NIC compliance.</span>
          {messages.length > 2 && (
            <button
              onClick={handleReset}
              className="text-gov-orange hover:text-orange-600 font-semibold flex items-center gap-1 hover:underline"
            >
              🔄 Ask Again Differently (Reset)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
