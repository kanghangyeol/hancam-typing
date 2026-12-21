import type { Lang } from './i18n';

export type TypingMode = 'position' | 'word' | 'short' | 'long' | 'anthem';
export const TYPING_MODES: TypingMode[] = ['position', 'word', 'short', 'long', 'anthem'];

/** 모드별 연습 글. anthem은 캄보디아 국가와 대한민국 애국가 1절을 따로 고릅니다. */
export const TYPING_TEXTS: Record<Exclude<TypingMode, 'anthem'>, Record<Lang, string>> = {
  position: {
    ko: 'asdf jkl; asdf jkl; qwer uiop zxcv m,./',
    km: 'asdf jkl; asdf jkl; qwer uiop zxcv m,./',
    en: 'asdf jkl; asdf jkl; qwer uiop zxcv m,./',
  },
  word: {
    ko: '사과 바나나 학교 친구 선생님 코코넛 연꽃 앙코르',
    km: 'ប៉ោម ចេក សាលា មិត្ត គ្រូ ដូង ផ្កាឈូក អង្គរ',
    en: 'apple banana school friend teacher coconut lotus angkor',
  },
  short: {
    ko: '오늘도 즐겁게 타자 연습을 해요. 손가락을 바르게 놓고 천천히 정확하게 쳐요.',
    km: 'ថ្ងៃនេះយើងហាត់វាយអក្សរដោយសប្បាយ។ ដាក់ម្រាមឱ្យត្រូវ ហើយវាយយឺតៗឱ្យត្រឹមត្រូវ។',
    en: 'Today we practice typing with joy. Put your fingers right and type slowly and correctly.',
  },
  long: {
    ko: '캄보디아의 아침은 연꽃이 피는 연못에서 시작됩니다. 아이들은 책가방을 메고 학교로 걸어가며 친구들과 인사를 나눕니다. 컴퓨터실에서는 한 글자씩 정성껏 타자를 치며 새로운 세상을 배웁니다. 매일 조금씩 연습하면 어느새 빠르고 정확하게 글을 쓸 수 있게 됩니다.',
    km: 'ព្រឹកនៅកម្ពុជាចាប់ផ្តើមនៅស្រះផ្កាឈូក។ ក្មេងៗស្ពាយកាតាបដើរទៅសាលា ហើយស្វាគមន៍មិត្តភក្តិ។ នៅបន្ទប់កុំព្យូទ័រ ពួកគេវាយអក្សរម្តងមួយៗ ហើយរៀនពិភពថ្មី។ ហាត់បន្តិចម្តងៗរាល់ថ្ងៃ នឹងវាយបានលឿននិងត្រឹមត្រូវ។',
    en: 'The morning in Cambodia begins at a pond of blooming lotus flowers. Children walk to school with their bags and greet their friends. In the computer room they type letter by letter and learn a new world. A little practice every day makes typing fast and accurate.',
  },
};

export const ANTHEMS: { key: 'cambodia' | 'korea'; text: string }[] = [
  {
    key: 'cambodia',
    // 캄보디아 국가 '노코르 리치' 1절 첫 부분
    text: 'សូមព្រះប្រទានពរជ័យ ដល់ព្រះមហាក្សត្រ យើងខ្ញុំសូមថ្វាយបង្គំ',
  },
  {
    key: 'korea',
    // 대한민국 애국가 1절 첫 부분
    text: '동해물과 백두산이 마르고 닳도록 하느님이 보우하사 우리나라 만세',
  },
];

/** 캄보디아어 결합 문자를 고려해 글자 단위로 나눕니다. */
export function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return [...seg.segment(text)].map((s) => s.segment);
  }
  return [...text];
}

export function typingStats(target: string, typed: string, elapsedSec: number) {
  const t = graphemes(target);
  const y = graphemes(typed);
  const correct = y.filter((c, i) => c === t[i]).length;
  const accuracy = y.length ? Math.round((correct / y.length) * 1000) / 10 : 100;
  const minutes = Math.max(elapsedSec, 1) / 60;
  const speed = Math.round((correct / minutes) * 10) / 10; // 타수: 분당 맞힌 글자 수
  return { correct, total: t.length, typedCount: y.length, accuracy, speed };
}

/* ---------- 다음에 누를 키 계산 ---------- */
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ'];
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JAMO: Record<string, string> = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };

/** 글을 실제로 누르는 키 순서로 풉니다. 한글은 자모로, 캄보디아어는 코드 포인트로 나눕니다. */
export function keystrokes(text: string): string[] {
  return [...text].flatMap((ch) => {
    const n = ch.charCodeAt(0) - 0xac00;
    if (n >= 0 && n < 11172) return [CHO[Math.floor(n / 588)], ...JUNG[Math.floor((n % 588) / 28)], ...JONG[n % 28]];
    return JAMO[ch] ? [...JAMO[ch]] : [ch];
  });
}

/** 다음에 누를 키의 글자. 틀린 글자가 있으면 글자 수 기준으로 이어서 안내합니다. */
export function nextKeystroke(target: string, typed: string): string | undefined {
  const t = keystrokes(target);
  const y = keystrokes(typed);
  if (y.every((k, i) => k === t[i])) return t[y.length];
  return keystrokes(graphemes(target)[graphemes(typed).length] ?? '')[0];
}
