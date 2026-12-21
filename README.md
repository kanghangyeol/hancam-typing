# 한캄타자연습 (hancam-typing)

캄보디아 초등학생을 위한 타자 연습 웹사이트입니다.
한국어·캄보디아어·영어를 지원하고, 타자 연습과 게임 7종
(사진 단어, 화살 던지기, 코코넛 원숭이, 축구 승부차기, 배구,
마우스 미로, 무궁화꽃이 피었습니다)과 게임별 랭킹을 제공합니다.

## 기술 구성

- Next.js + React + TypeScript
- Supabase (PostgreSQL, 실시간 랭킹)
- Vercel 배포

## Supabase 설정

1. [supabase.com](https://supabase.com)에서 프로젝트를 만듭니다. 리전은 Singapore를 권장합니다.
2. 대시보드 **SQL Editor**에 [`supabase/schema.sql`](supabase/schema.sql) 전체를 붙여넣고 실행합니다.
3. **Settings → API**에서 Project URL과 anon public key를 복사합니다.
4. 아래 환경변수를 `.env.local`과 Vercel 프로젝트 설정에 넣습니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
# 서버 전용. 절대 NEXT_PUBLIC_ 접두사를 붙이지 마세요.
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
```

## 보안 원칙

- 학생 PIN 원문은 저장하지 않고 서버에서 해시한 값만 저장합니다.
- 가입, PIN 검증, 점수 저장은 서버 API Route가 service_role 키로 수행합니다.
- 브라우저(anon 키)는 반 목록, 학생 명단 뷰, 랭킹 뷰만 읽을 수 있습니다.
- `service_role` 키는 코드와 Git에 올리지 않습니다.
