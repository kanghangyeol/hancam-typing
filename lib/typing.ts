import type { Lang } from './i18n';

export type TypingMode = 'position' | 'word' | 'short' | 'long' | 'anthem';
export const TYPING_MODES: TypingMode[] = ['position', 'word', 'short', 'long', 'anthem'];

/** 모드별 연습 글. 모드마다 여러 개라 아이들이 골라 가며 칩니다(첫 번째 글은 예전 그대로). */
export const TYPING_TEXTS: Record<Exclude<TypingMode, 'anthem'>, Record<Lang, string[]>> = {
  position: {
    ko: [
      'asdf jkl; asdf jkl; qwer uiop zxcv m,./',
      'ㅁㄴㅇㄹ ㅓㅏㅣ ㅁㄴㅇㄹ ㅓㅏㅣ',
      'ㄹㄹㄹ ㅓㅓㅓ ㅇㅇㅇ ㅏㅏㅏ ㄴㄴㄴ ㅣㅣㅣ',
      'ㅂㅈㄷㄱㅅ ㅛㅕㅑㅐㅔ ㅂㅈㄷㄱㅅ ㅛㅕㅑㅐㅔ',
      'ㅋㅌㅊㅍ ㅠㅜㅡ ㅋㅌㅊㅍ ㅠㅜㅡ',
      'ㄹㅓ ㅇㅏ ㄴㅣ ㄹㅓ ㅇㅏ ㄴㅣ ㅎㅗ ㅎㅗ',
    ],
    km: [
      'asdf jkl; asdf jkl; qwer uiop zxcv m,./',
      'ស ដ ថ ង ហ ក ល ស ដ ថ ង ហ ក ល',
      'ថ ថ ក ក ដ ដ ល ល ស ស',
      'ឆ រ ត យ ផ ឆ រ ត យ ផ',
      'ខ ច វ ប ន ម ខ ច វ ប ន ម',
      '១២៣៤ ៥៦៧៨ ៩០ ១២៣៤ ៥៦៧៨ ៩០',
    ],
    en: [
      'asdf jkl; asdf jkl; qwer uiop zxcv m,./',
      'fff jjj ddd kkk sss lll aaa ;;;',
      'fj dk sl a; gh fj dk sl a; gh',
      'qwert yuiop qwert yuiop',
      'zxcvb nm,./ zxcvb nm,./',
      '12345 67890 12345 67890',
    ],
  },
  word: {
    ko: [
      '사과 바나나 학교 친구 선생님 코코넛 연꽃 앙코르',
      '엄마 아빠 언니 오빠 동생 가족 할머니',
      '강아지 고양이 닭 소 물고기 코끼리 원숭이',
      '빨강 파랑 노랑 초록 하양 검정',
      '하나 둘 셋 넷 다섯 여섯 일곱',
      '머리 손 발 눈 코 입 귀',
      '책상 의자 문 창문 컴퓨터 자판 마우스',
    ],
    km: [
      'ប៉ោម ចេក សាលា មិត្ត គ្រូ ដូង ផ្កាឈូក អង្គរ',
      'ម្តាយ ឪពុក បងប្អូន គ្រួសារ យាយ តា',
      'ឆ្កែ ឆ្មា មាន់ គោ ត្រី ដំរី ស្វា',
      'ក្រហម ខៀវ លឿង បៃតង ស ខ្មៅ',
      'មួយ ពីរ បី បួន ប្រាំ ប្រាំមួយ ប្រាំពីរ',
      'ក្បាល ដៃ ជើង ភ្នែក ច្រមុះ មាត់ ត្រចៀក',
      'តុ កៅអី ទ្វារ បង្អួច កុំព្យូទ័រ ក្តារចុច កណ្តុរ',
    ],
    en: [
      'apple banana school friend teacher coconut lotus angkor',
      'mother father sister brother baby family grandma',
      'dog cat chicken cow fish elephant monkey',
      'red blue yellow green white black',
      'one two three four five six seven',
      'head hand foot eye nose mouth ear',
      'desk chair door window computer keyboard mouse',
    ],
  },
  short: {
    ko: [
      '오늘도 즐겁게 타자 연습을 해요. 손가락을 바르게 놓고 천천히 정확하게 쳐요.',
      '나는 날마다 학교에 가요.',
      '나는 엄마와 아빠를 사랑해요.',
      '고양이가 의자 위에서 자요.',
      '우리는 선생님과 컴퓨터를 배워요.',
      '오늘은 날씨가 좋아요.',
      '나는 망고와 바나나를 먹어요.',
    ],
    km: [
      'ថ្ងៃនេះយើងហាត់វាយអក្សរដោយសប្បាយ។ ដាក់ម្រាមឱ្យត្រូវ ហើយវាយយឺតៗឱ្យត្រឹមត្រូវ។',
      'ខ្ញុំទៅសាលារៀនរាល់ថ្ងៃ។',
      'ខ្ញុំស្រឡាញ់ម្តាយ និងឪពុក។',
      'ឆ្មាដេកនៅលើកៅអី។',
      'យើងរៀនកុំព្យូទ័រជាមួយគ្រូ។',
      'ថ្ងៃនេះអាកាសធាតុល្អ។',
      'ខ្ញុំញ៉ាំស្វាយ និងចេក។',
    ],
    en: [
      'Today we practice typing with joy. Put your fingers right and type slowly and correctly.',
      'I go to school every day.',
      'I love my mother and father.',
      'The cat sleeps on the chair.',
      'We learn computers with our teacher.',
      'The weather is nice today.',
      'I eat mangoes and bananas.',
    ],
  },
  long: {
    ko: [
      '캄보디아의 아침은 연꽃이 피는 연못에서 시작됩니다. 아이들은 책가방을 메고 학교로 걸어가며 친구들과 인사를 나눕니다. 컴퓨터실에서는 한 글자씩 정성껏 타자를 치며 새로운 세상을 배웁니다. 매일 조금씩 연습하면 어느새 빠르고 정확하게 글을 쓸 수 있게 됩니다.',
      '앙코르 와트는 시엠레아프에 있는 아름다운 사원입니다. 여러 나라에서 많은 사람들이 이 사원을 보러 옵니다. 우리는 캄보디아가 자랑스럽습니다.',
      '나는 아침마다 일찍 일어납니다. 이를 닦고 씻습니다. 엄마가 밥을 해 주십니다. 그다음 친구들과 함께 학교에 걸어갑니다.',
      '컴퓨터는 우리가 많이 배우도록 도와줍니다. 우리는 글을 쓰고, 그림을 그리고, 게임도 할 수 있습니다. 타자를 칠 때는 바르게 앉아 화면을 봅니다. 날마다 연습하면 빨라집니다.',
    ],
    km: [
      'ព្រឹកនៅកម្ពុជាចាប់ផ្តើមនៅស្រះផ្កាឈូក។ ក្មេងៗស្ពាយកាតាបដើរទៅសាលា ហើយស្វាគមន៍មិត្តភក្តិ។ នៅបន្ទប់កុំព្យូទ័រ ពួកគេវាយអក្សរម្តងមួយៗ ហើយរៀនពិភពថ្មី។ ហាត់បន្តិចម្តងៗរាល់ថ្ងៃ នឹងវាយបានលឿននិងត្រឹមត្រូវ។',
      'អង្គរវត្តជាប្រាសាទដ៏ស្រស់ស្អាតនៅខេត្តសៀមរាប។ ភ្ញៀវមកពីប្រទេសជាច្រើនដើម្បីមើលប្រាសាទនេះ។ យើងមានមោទនភាពចំពោះប្រទេសកម្ពុជា។',
      'រៀងរាល់ព្រឹក ខ្ញុំក្រោកពីដំណេកពីព្រលឹម។ ខ្ញុំដុសធ្មេញ ហើយងូតទឹក។ ម្តាយធ្វើបាយឱ្យខ្ញុំញ៉ាំ។ បន្ទាប់មក ខ្ញុំដើរទៅសាលារៀនជាមួយមិត្តភក្តិ។',
      'កុំព្យូទ័រជួយយើងឱ្យរៀនបានច្រើន។ យើងអាចសរសេរ គូររូប និងលេងហ្គេម។ ពេលវាយអក្សរ ត្រូវអង្គុយឱ្យត្រង់ ហើយមើលអេក្រង់។ ហាត់រាល់ថ្ងៃ នោះយើងនឹងវាយបានលឿន។',
    ],
    en: [
      'The morning in Cambodia begins at a pond of blooming lotus flowers. Children walk to school with their bags and greet their friends. In the computer room they type letter by letter and learn a new world. A little practice every day makes typing fast and accurate.',
      'Angkor Wat is a beautiful temple in Siem Reap. Many people come from many countries to see it. We are proud of Cambodia.',
      'Every morning I get up early. I brush my teeth and wash. My mother cooks rice for me. Then I walk to school with my friends.',
      'Computers help us learn a lot. We can write, draw and play games. When we type, we sit up straight and look at the screen. If we practice every day, we get faster.',
    ],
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

/** 이 모드에 글이 몇 개 있는지 */
export function textCount(mode: TypingMode, lang: Lang): number {
  return mode === 'anthem' ? 1 : TYPING_TEXTS[mode][lang].length;
}
/** 모드와 글자, 몇 번째 글인지에 해당하는 글. 국가는 캄보디아어면 캄보디아, 아니면 대한민국 애국가입니다. */
export function textFor(mode: TypingMode, lang: Lang, n = 0): string {
  if (mode === 'anthem') return ANTHEMS[lang === 'km' ? 0 : 1].text;
  const list = TYPING_TEXTS[mode][lang];
  return list[Math.min(list.length - 1, Math.max(0, Math.floor(n) || 0))];
}

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
/** 나누기는 느린 편이고 같은 글을 키마다 다시 나누므로 기억해 둡니다 */
const split = new Map<string, readonly string[]>();

/** 캄보디아어 결합 문자를 고려해 글자 단위로 나눕니다. */
export function graphemes(text: string): readonly string[] {
  let parts = split.get(text);
  if (!parts) {
    parts = segmenter ? [...segmenter.segment(text)].map((s) => s.segment) : [...text];
    if (split.size > 300) split.clear();
    split.set(text, parts);
  }
  return parts;
}

/** 정확도는 누른 키 기준, 타수는 1분에 완성한 글자 수 */
export function typingStats(text: string, pos: number, errors: number, elapsedSec: number) {
  let at = 0; let typedCount = 0;
  const all = graphemes(text);
  for (const g of all) { at += keystrokes(g).length; if (at <= pos) typedCount += 1; }
  const accuracy = pos + errors ? Math.round((pos / (pos + errors)) * 1000) / 10 : 100;
  const speed = Math.round((typedCount / (Math.max(elapsedSec, 1) / 60)) * 10) / 10;
  return { total: all.length, typedCount, accuracy, speed };
}

/* ---------- 누를 키 순서 ---------- */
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
