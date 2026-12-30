import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { cookies } from "next/headers";
import { Providers } from "./providers";
import { LANGUAGE_COOKIE, languageFromCookie } from "@/lib/language";

// Verisem type system: Be Vietnam Pro (UI), Newsreader (editorial headings, CV quotes),
// JetBrains Mono (scores, counts, IDs). All three ship a Vietnamese subset.
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Verisem | Tuyển dụng dựa trên bằng chứng",
  description: "Verisem đọc kỹ CV, kiểm chứng từng nhận định bằng đoạn trích gốc và xếp hạng ứng viên theo mức phù hợp với vị trí."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Render in the language the user picked (cookie written by the language switcher) so the server HTML
  // matches the client. Reading cookies makes pages render per request.
  const language = languageFromCookie((await cookies()).get(LANGUAGE_COOKIE)?.value);

  return (
    <html lang={language.toLowerCase()} className={`${beVietnamPro.variable} ${newsreader.variable} ${jetbrainsMono.variable} ${beVietnamPro.className}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers initialLanguage={language}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
