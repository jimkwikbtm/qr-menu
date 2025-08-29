import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QR Menu - Restaurant Management System",
  description: "Complete QR code-based restaurant management system for multi-branch restaurants in Bangladesh. Order management, staff coordination, and customer experience.",
  keywords: [
    "QR Menu", 
    "Restaurant Management", 
    "Bangladesh", 
    "Multi-branch", 
    "Order Management", 
    "Staff Management", 
    "QR Code", 
    "Restaurant POS",
    "Digital Menu"
  ],
  authors: [{ name: "QR Menu System" }],
  openGraph: {
    title: "QR Menu - Restaurant Management System",
    description: "Complete QR code-based restaurant management system for multi-branch restaurants",
    type: "website",
    locale: "en_BD",
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Menu - Restaurant Management System",
    description: "Complete QR code-based restaurant management system",
  },
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
  robots: "index, follow",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "QR Menu",
    "application-name": "QR Menu",
    "msapplication-TileColor": "#000000",
    "msapplication-config": "/browserconfig.xml",
    "theme-color": "#000000",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-BD" suppressHydrationWarning>
      <head>
        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* DNS prefetch for potential external resources */}
        <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
        
        {/* Favicon and app icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        
        {/* Manifest for PWA */}
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased bg-gray-50 text-gray-900`}
      >
        {/* Performance optimization: Reduce layout shift */}
        <div className="min-h-screen">
          {children}
        </div>
        <Toaster />
        
        {/* Performance monitoring script (optional) */}
        {process.env.NODE_ENV === 'production' && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                // Performance monitoring
                if ('performance' in window && 'PerformanceObserver' in window) {
                  const observer = new PerformanceObserver((list) => {
                    list.getEntries().forEach((entry) => {
                      if (entry.entryType === 'largest-contentful-paint') {
                        console.log('LCP:', entry.startTime);
                      }
                    });
                  });
                  observer.observe({ entryTypes: ['largest-contentful-paint'] });
                }
              `,
            }}
          />
        )}
      </body>
    </html>
  );
}
