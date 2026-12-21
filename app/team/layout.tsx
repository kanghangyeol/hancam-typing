import type { Metadata } from 'next';

// 실명이 있는 화면이라 검색에는 나오지 않게 합니다
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function TeamLayout({ children }: { children: React.ReactNode }) { return children; }
