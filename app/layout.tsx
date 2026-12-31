import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { cookies } from "next/headers";
import { Providers } from "./providers";
import { LANGUAGE_COOKIE, languageFromCookie } from "@/lib/language";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Verisem – Tuyển dụng dựa trên bằng chứng",
  description: "Verisem giúp ứng viên tìm việc phù hợp và giúp nhà tuyển dụng đọc CV nhanh hơn: mỗi điểm số đều đi kèm dòng CV làm bằng chứng.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Render in the language the user picked (cookie written by the language switcher) so the server HTML
  // matches the client. Reading cookies makes pages render per request.
  const language = languageFromCookie((await cookies()).get(LANGUAGE_COOKIE)?.value);

  return (
    <html lang={language.toLowerCase()} className={beVietnamPro.variable} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers initialLanguage={language}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
