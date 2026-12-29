import './globals.css';
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: 'Form & Field | The Everyday Edit',
  description: 'Explore considered everyday clothing and accessories at Form & Field.'
};
export default function RootLayout({children}) {
  return <html lang="en"><body>{children}</body></html>;
}
