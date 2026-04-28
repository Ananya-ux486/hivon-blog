import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Hivon Blog — AI-Powered Blogging Platform',
  description: 'A modern blogging platform with AI-generated summaries',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f13 0%, #13131f 50%, #0f0f13 100%)' }}>
        <Navbar />
        <main className="pt-16">
          {children}
        </main>
      </body>
    </html>
  )
}
