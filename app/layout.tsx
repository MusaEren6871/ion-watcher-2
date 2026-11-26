import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ION Watcher",
  description:
    "Ağ trafiğini gerçek zamanlı izleyen, paket ve protokol analiziyle tehditleri görünür kılan yerli NDR çözümü.",
  icons: {
    icon: "/Logo.png",
    shortcut: "/Logo.png",
    apple: "/Logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NB4H64NG" />
        <script
          id="google-tag-init"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
