import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-kr",
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "BlueHour",
  description: "Before Your Sunrise — AI 기반 이력서 분석, CS 퀴즈, 지원 현황 관리 플랫폼",
  metadataBase: new URL("https://bluehour.my"),
  openGraph: {
    title: "BlueHour",
    description: "Before Your Sunrise, 당신의 아침이 시작되는 곳",
    siteName: "BlueHour",
    url: "https://bluehour.my",
  },
};

// <link>로 불러오면 아이콘 기본 크기(24px)가 text-* 유틸리티를 모두 덮으므로 base 레이어로 불러온다.
// globals.css의 외부 @import는 프로덕션 빌드에서 빠지므로 여기에 둔다.
const ICON_FONT_CSS =
  '@import url("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1") layer(base);';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: ICON_FONT_CSS }} />
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} ${notoSansKR.variable} antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Providers>{children}</Providers>
          <Toaster richColors position="top-right" />
          <SpeedInsights />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
