import { redirect } from 'next/navigation';

/** 선택 화면은 제거했습니다. 옛 주소로 들어와도 바로 로그인(명단+PIN)으로 보냅니다. */
export default async function AuthPage({ searchParams }: { searchParams: Promise<{ timeout?: string }> }) {
  const params = await searchParams;
  redirect(params.timeout === '1' ? '/login?timeout=1' : '/login');
}
