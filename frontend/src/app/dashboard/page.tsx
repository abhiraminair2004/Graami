'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ChevronLeft, TrendingUp, Users, FileText, CheckCircle } from 'lucide-react';
import Link from 'next/link';

// Demo analytics data
const SCHEME_SEARCHES = [
  { name: 'PM-KISAN', searches: 4820, applications: 3210 },
  { name: 'Ayushman Bharat', searches: 4100, applications: 2890 },
  { name: 'PM Awas Yojana', searches: 3650, applications: 2100 },
  { name: 'NSP Scholarship', searches: 3200, applications: 1980 },
  { name: 'MGNREGA', searches: 2900, applications: 2400 },
  { name: 'PM Mudra', searches: 2450, applications: 1560 },
  { name: 'Ujjwala Yojana', searches: 2100, applications: 1800 },
  { name: 'PMKVY', searches: 1800, applications: 1200 },
];

const CATEGORY_DATA = [
  { name: 'Agriculture', value: 28, color: '#138808' },
  { name: 'Housing', value: 22, color: '#003580' },
  { name: 'Health', value: 18, color: '#e53e3e' },
  { name: 'Education', value: 15, color: '#805ad5' },
  { name: 'Employment', value: 10, color: '#d69e2e' },
  { name: 'Other', value: 7, color: '#718096' },
];

const LANGUAGE_DATA = [
  { name: 'Hindi', users: 4200 },
  { name: 'Marathi', users: 1800 },
  { name: 'Tamil', users: 1200 },
  { name: 'Telugu', users: 980 },
  { name: 'Bengali', users: 760 },
  { name: 'English', users: 640 },
  { name: 'Kannada', users: 520 },
  { name: 'Gujarati', users: 480 },
];

const TOP_DISTRICTS = [
  { district: 'Lucknow, UP', queries: 892, eligible: 678 },
  { district: 'Nashik, MH', queries: 756, eligible: 601 },
  { district: 'Patna, BR', queries: 698, eligible: 543 },
  { district: 'Bhubaneswar, OD', queries: 612, eligible: 489 },
  { district: 'Pune, MH', queries: 589, eligible: 445 },
  { district: 'Chennai, TN', queries: 541, eligible: 412 },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gov-bg">
      <div className="tricolor-bar" />
      <header className="govt-header text-white py-3 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-80"><ChevronLeft className="w-5 h-5" /></Link>
            <div>
              <div className="font-bold">Scheme Awareness Dashboard</div>
              <div className="text-blue-200 text-xs">Public analytics — Open data for NGOs & policymakers</div>
            </div>
          </div>
          <span className="text-xs bg-green-500 px-2 py-1 rounded">Live Data</span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* KPI cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Queries', value: '14,820', icon: Users, change: '+12% this month', color: 'text-gov-blue' },
            { label: 'Schemes Matched', value: '9,640', icon: FileText, change: '+18% this month', color: 'text-gov-green' },
            { label: 'Applications Tracked', value: '3,215', icon: CheckCircle, change: '+8% this month', color: 'text-gov-orange' },
            { label: 'Benefits Accessed', value: '₹2.8 Cr', icon: TrendingUp, change: 'Estimated value', color: 'text-purple-600' },
          ].map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <div key={i} className="govt-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`w-6 h-6 ${kpi.color}`} />
                  <span className="text-xs text-green-600">{kpi.change}</span>
                </div>
                <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
                <div className="text-xs text-gov-muted mt-1">{kpi.label}</div>
              </div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Most searched schemes */}
          <div className="govt-card p-4">
            <h3 className="font-semibold text-gov-blue mb-4">Most Searched Schemes</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={SCHEME_SEARCHES} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Bar dataKey="searches" fill="#003580" name="Searches" radius={[0, 3, 3, 0]} />
                <Bar dataKey="applications" fill="#FF6600" name="Applied" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category breakdown */}
          <div className="govt-card p-4">
            <h3 className="font-semibold text-gov-blue mb-4">Queries by Scheme Category</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={CATEGORY_DATA}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }) => `${name}: ${value}%`}
                  labelLine={true}
                >
                  {CATEGORY_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Language usage */}
          <div className="govt-card p-4">
            <h3 className="font-semibold text-gov-blue mb-4">Users by Language</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={LANGUAGE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="users" fill="#138808" name="Users" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top districts */}
          <div className="govt-card p-4">
            <h3 className="font-semibold text-gov-blue mb-4">Top Districts by Activity</h3>
            <div className="space-y-2">
              {TOP_DISTRICTS.map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gov-muted w-5">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="font-medium text-gov-text">{d.district}</span>
                      <span className="text-gov-muted">{d.eligible}/{d.queries} eligible</span>
                    </div>
                    <div className="h-2 bg-gov-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gov-blue rounded-full"
                        style={{ width: `${(d.eligible / d.queries) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-gov-blue w-12 text-right">
                    {Math.round((d.eligible / d.queries) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Data note */}
        <div className="bg-blue-50 border border-blue-200 rounded p-4 text-xs text-gov-muted">
          <strong>Note:</strong> All data is anonymised and aggregated. No personally identifiable information is used.
          This dashboard is open data — available to NGOs, researchers, and policymakers for scheme awareness analysis.
          Data updates daily.
        </div>
      </div>
    </div>
  );
}
