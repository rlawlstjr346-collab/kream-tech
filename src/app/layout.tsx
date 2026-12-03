import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'KREAM TECH — STYLE ARCHIVE',
  description: '데스크 셋업 사진 위 기기 핀을 호버해 KREAM 테크 시세와 데스크테리어 브랜드로 바로 연결하는 블랙 에디션 아카이브',
};

export const viewport: Viewport = {
  themeColor: '#09090B',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://thumb.wikimedia.org" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
