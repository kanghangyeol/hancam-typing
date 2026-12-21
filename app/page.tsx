import { redirect } from 'next/navigation';

/** 첫 방문 시 시작 화면 없이 홈이 먼저 보입니다. 게스트도 로그인 없이 바로 게임을 시작할 수 있습니다. */
export default function RootPage() {
  redirect('/home');
}
