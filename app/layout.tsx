import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: { default: 'HabitBloom — Grow a little every day', template: '%s | HabitBloom' },
  description: 'Build meaningful habits and grow a beautiful virtual garden.'
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
