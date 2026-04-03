import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://festa-loop.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "FESTA Loop",
    template: "%s | FESTA Loop",
  },
  description:
    "지역 관광 공공데이터 기반 지자체 축제 기획 반복 플랫폼. 수요 시뮬레이션·ML 예측·AI 검토를 통해 데이터로 결정하는 축제 기획.",
  keywords: ["축제 기획", "지자체", "관광데이터", "수요 예측", "한국관광공사", "FESTA Loop"],
  authors: [{ name: "펠로(FELO)" }],
  creator: "펠로(FELO)",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: BASE_URL,
    siteName: "FESTA Loop",
    title: "FESTA Loop — 데이터로 결정하는 지자체 축제 기획",
    description:
      "지역 관광 공공데이터 기반 지자체 축제 기획 반복 플랫폼. 수요 시뮬레이션·ML 예측·AI 검토를 통해 매년 반복되는 축제 실패를 막습니다.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "FESTA Loop — 지자체 축제 기획 플랫폼",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FESTA Loop — 데이터로 결정하는 지자체 축제 기획",
    description:
      "지역 관광 공공데이터 기반 지자체 축제 기획 반복 플랫폼. 수요 시뮬레이션·ML 예측·AI 검토.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
