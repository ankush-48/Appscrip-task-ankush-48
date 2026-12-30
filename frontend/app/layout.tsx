import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata = {
  metadataBase:new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title:'Discover Our Products | Mettā Muse',
  description:'Explore independent makers and considered accessories at Mettā Muse.'
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
