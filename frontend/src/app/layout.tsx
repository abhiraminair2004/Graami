import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Graami — Government Scheme Navigator',
  description: 'AI-Powered Government Scheme Navigator. Speak your problem. Get your entitlement.',
  manifest: '/manifest.json',
  themeColor: '#003580',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
