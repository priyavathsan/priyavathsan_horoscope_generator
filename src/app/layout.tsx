import type { Metadata } from "next";
import { Cinzel, Inter, Noto_Sans_Tamil, Noto_Serif_Tamil } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tamil",
  display: "swap",
});

const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ["tamil", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif-tamil",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sri Ramanujar Jadhaga Service [Part of Sri Ramanujar Seva Trust, Vriddhachalam] | Traditional South Indian Vedic Jathagam Calculator",
  description:
    "பாரம்பரிய பஞ்சாங்கக் கணித முறைப்படி ஜாதகம் கணிக்கும் செயலி — Traditional South Indian Tamil horoscope calculator with exact base-60 Panchangam arithmetic, sidereal ephemeris, Rasi & Navamsa SVG charts, Vimshottari Dasa Bhukti, and Tamil PDF export.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ta"
      className={`${inter.variable} ${cinzel.variable} ${notoSansTamil.variable} ${notoSerifTamil.variable}`}
    >
      <body className="font-sans antialiased flex flex-col min-h-screen">
        <div className="no-print">
          <SiteHeader />
        </div>
        <main className="flex-1">{children}</main>
        <div className="no-print">
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
