import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "თერგი · Tergi — ჩვენი უბნის პრობლემების რუკა",
  description: "თერგი — საქართველოს პრობლემებისა და გაუმჯობესების იდეების რუკა. მოქალაქეთა შეტყობინებები უკეთესი გარემოსთვის.",
  manifest:"/manifest.webmanifest",
  metadataBase: new URL("https://tergi.org"),
  openGraph:{title:"თერგი · Tergi",siteName:"თერგი · Tergi",description:"Map community problems and ideas for a better Georgia.",locale:"ka_GE",alternateLocale:["en_GB"],type:"website",images:[{url:"/og-tergi.png",width:1200,height:630,alt:"თერგი · Tergi"}]},
  twitter:{card:"summary_large_image",title:"თერგი · Tergi",description:"Map community problems and ideas for a better Georgia.",images:["/og-tergi.png"]},
  icons: {
    icon: "/favicon.svg?v=tergi",
    shortcut: "/favicon.svg?v=tergi",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ka">
      <body className="antialiased">{children}</body>
    </html>
  );
}
