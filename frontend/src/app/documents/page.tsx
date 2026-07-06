'use client';

import { useState, useRef } from 'react';
import { ChevronLeft, Upload, Camera, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import Link from 'next/link';
import { verifyDocument } from '@/lib/api';

const DOC_TYPES = [
  { id: 'aadhaar', label: 'Aadhaar Card', desc: 'UIDAI Aadhaar / e-Aadhaar' },
  { id: 'ration_card', label: 'Ration Card', desc: 'BPL / APL / AAY' },
  { id: 'caste_cert', label: 'Caste Certificate', desc: 'SC / ST / OBC Certificate' },
  { id: 'income_cert', label: 'Income Certificate', desc: 'Annual income proof' },
  { id: 'land_record', label: 'Land Record', desc: 'Khasra / Khatauni / 7/12' },
  { id: 'birth_cert', label: 'Birth Certificate', desc: 'Age proof' },
];

export default function DocumentsPage() {
  const [docType, setDocType] = useState('aadhaar');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageB64, setImageB64] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const full = reader.result as string;
      setImagePreview(full);
      setImageB64(full.split(',')[1]);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleVerify = async () => {
    if (!imageB64) return;
    setLoading(true);
    try {
      const res = await verifyDocument(imageB64, docType, userName || undefined);
      setResult(res);
    } catch {
      setResult({ valid: false, message: 'Verification failed. Please try again.', mismatches: [] });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gov-bg">
      <div className="tricolor-bar" />
      <header className="govt-header text-white py-3 px-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Link href="/" className="hover:opacity-80"><ChevronLeft className="w-5 h-5" /></Link>
          <div>
            <div className="font-bold">Document Verification</div>
            <div className="text-blue-200 text-xs">दस्तावेज़ सत्यापन — Check before office visit</div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {/* Info banner */}
        <div className="bg-blue-50 border border-blue-200 rounded p-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-gov-blue flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-gov-blue">Why verify your documents?</p>
              <p className="text-sm text-gov-text mt-1">
                Many applications are rejected because the name or date of birth on the document doesn't match the application form.
                Upload your document here — we'll check for mismatches <strong>before</strong> you visit the government office.
              </p>
            </div>
          </div>
        </div>

        {/* Doc type selector */}
        <div className="govt-card p-4">
          <h3 className="font-semibold text-gov-blue mb-3">1. Select Document Type</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DOC_TYPES.map(dt => (
              <button
                key={dt.id}
                onClick={() => setDocType(dt.id)}
                className={`text-left p-3 rounded border transition-colors ${
                  docType === dt.id
                    ? 'bg-gov-blue text-white border-gov-blue'
                    : 'bg-white border-gov-border hover:border-gov-blue text-gov-text'
                }`}
              >
                <div className="text-sm font-medium">{dt.label}</div>
                <div className={`text-xs mt-0.5 ${docType === dt.id ? 'text-blue-200' : 'text-gov-muted'}`}>{dt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Your name */}
        <div className="govt-card p-4">
          <h3 className="font-semibold text-gov-blue mb-3">2. Your Name (as on application)</h3>
          <input
            type="text"
            value={userName}
            onChange={e => setUserName(e.target.value)}
            placeholder="Enter your name exactly as you'll write on the form"
            className="w-full border border-gov-border rounded px-3 py-2 text-sm focus:outline-none focus:border-gov-blue"
          />
        </div>

        {/* Upload */}
        <div className="govt-card p-4">
          <h3 className="font-semibold text-gov-blue mb-3">3. Upload or Photograph Document</h3>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gov-border rounded-lg p-8 text-center cursor-pointer hover:border-gov-blue hover:bg-blue-50 transition-colors"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="Document" className="max-h-48 mx-auto rounded shadow" />
            ) : (
              <div>
                <Camera className="w-12 h-12 text-gov-muted mx-auto mb-3" />
                <p className="text-gov-text font-medium">Click to take photo or upload</p>
                <p className="text-gov-muted text-sm mt-1">JPG, PNG supported · Max 5MB</p>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
          />
          {imagePreview && (
            <button
              onClick={() => { setImagePreview(null); setImageB64(null); setResult(null); }}
              className="mt-2 text-xs text-red-500 hover:underline"
            >
              Remove image
            </button>
          )}
        </div>

        {/* Verify button */}
        <button
          onClick={handleVerify}
          disabled={!imageB64 || loading}
          className="w-full bg-gov-blue text-white py-3 rounded font-semibold text-sm hover:bg-gov-blue-light disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '⏳ Verifying Document...' : '🔍 Verify Document'}
        </button>

        {/* Result */}
        {result && (
          <div className={`govt-card p-4 ${result.valid ? 'border-green-300' : 'border-red-300'}`}>
            <div className="flex items-start gap-3">
              {result.valid ? (
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={`font-semibold ${result.valid ? 'text-green-700' : 'text-red-700'}`}>
                  {result.valid ? '✅ Document Looks Good!' : '⚠️ Issues Found — Please Fix Before Visiting Office'}
                </p>
                <p className="text-sm text-gov-text mt-1">{result.message}</p>

                {result.extracted && (
                  <div className="mt-3 bg-gov-bg rounded p-3">
                    <p className="text-xs font-semibold text-gov-blue mb-2">Extracted from Document:</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {Object.entries(result.extracted).map(([key, val]) => val ? (
                        <div key={key}>
                          <span className="text-gov-muted capitalize">{key.replace('_', ' ')}: </span>
                          <span className="font-medium text-gov-text">{val as string}</span>
                        </div>
                      ) : null)}
                    </div>
                  </div>
                )}

                {result.mismatches?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-red-700 mb-1">Mismatches Found:</p>
                    <ul className="space-y-1">
                      {result.mismatches.map((m: string, i: number) => (
                        <li key={i} className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">⚠️ {m}</li>
                      ))}
                    </ul>
                    <p className="text-xs text-gov-muted mt-2">
                      Fix these mismatches before submitting your application to avoid rejection.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="govt-card p-4">
          <h4 className="font-semibold text-gov-blue mb-2 text-sm">📸 Tips for Best Results</h4>
          <ul className="space-y-1 text-xs text-gov-text">
            {[
              'Place document on a flat, well-lit surface',
              'Ensure all text is clearly visible and not cut off',
              'Avoid shadows and reflections on the document',
              'Hold camera steady — blurry images give wrong results',
              'Both sides may be needed for some documents',
            ].map((t, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <span className="text-gov-green">✓</span> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
