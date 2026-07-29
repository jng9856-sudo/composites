import './globals.css';

export const metadata = {
  title: '제조법 문서 자동 생성 시스템',
  description: '화학 제조공정 표준서 및 제조법 자동생성 도구',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
