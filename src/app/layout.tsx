import type { Metadata, Viewport } from "next";
import { Courier_Prime, IBM_Plex_Mono, Kalam, Libre_Baskerville, Special_Elite, VT323 } from "next/font/google";
import "./globals.css";

const typewriter = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-typewriter" });
const courier = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-courier" });
const hand = Kalam({ weight: ["400", "700"], subsets: ["latin", "latin-ext"], variable: "--font-hand" });
const mono = IBM_Plex_Mono({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-plex" });
const crt = VT323({ weight: "400", subsets: ["latin"], variable: "--font-crt" });
const serif = Libre_Baskerville({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-bask" });

export const metadata: Metadata = {
  title: "TRACE",
  description: "A detective game: read the case file, and ask the records your questions in SQL. English and French."
};

export const viewport: Viewport = {
  themeColor: "#140d07",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${typewriter.variable} ${courier.variable} ${hand.variable} ${mono.variable} ${crt.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
