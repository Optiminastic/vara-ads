import type { Metadata } from 'next'
import type React from 'react'

import { Toaster } from '@/components/ui/sonner'

import './globals.css'

export const metadata: Metadata = {
  title: 'Varaads · Buy ads or sell your ad space',
  description:
    'Varaads runs ad campaigns for advertisers (DSP) and pays publishers for their ad space (SSP), billed from a prepaid INR wallet.',
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps): React.JSX.Element {
  return (
    <html lang="en" className="antialiased">
      <body className="font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
