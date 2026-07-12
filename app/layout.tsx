import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif"
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: 'Galerie Antoine El Haibe — Furniture · Since 1956',
  description:
    'Galerie Antoine El Haibe, founded 1956 in Beit Ikiko, Tariq el 3am. Workshop-built indoor and outdoor furniture, antiques, dry firewood and live edge oak and walnut slabs from France.',
  applicationName: 'Galerie Antoine El Haibe',
  authors: [{ name: 'Galerie Antoine El Haibe' }],
  creator: 'Galerie Antoine El Haibe',
  publisher: 'Galerie Antoine El Haibe',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.svg',
  },
}

export const viewport: Viewport = {
  themeColor: '#f9f6f1',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${cormorant.variable} font-sans antialiased`}>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  )
}
