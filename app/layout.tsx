import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tally Prime - Custom Email Sender',
  description: 'Send emails with Ledger Statement PDFs',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
