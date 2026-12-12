import './globals.css';import type {Metadata} from 'next';
export const metadata:Metadata={title:'PropertySphere | Property & Rental Management',description:'Property listings, rental lifecycle and facility management workspace'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
