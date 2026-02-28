import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PeakPlay – Community Football Hub',
  description: 'Schedules, RSVPs, and announcements for Peakhurst Stars FC',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        {/* persistent top bar with app+club name for consistent branding */}
        <header className="app-header w-full py-2">
          <div className="max-w-3xl mx-auto flex justify-between items-center px-4">
            <span className="text-lg font-bold tracking-wider">PEAKPLAY</span>
            <span className="text-sm">Peakhurst Stars FC</span>
          </div>
        </header>
        <main className="flex-1">
          {children}
        </main>
        {/* Footer badge */}
        <footer className="w-full py-4 text-center border-t border-gray-200">
          <a 
            href="https://dev.to/devteam/happening-now-dev-weekend-challenge-submissions-due-march-2-at-759am-utc-5fg8" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-green-600 hover:text-green-700 underline"
          >
            Built for the DEV Weekend Challenge
          </a>
        </footer>
      </body>
    </html>
  )
}
