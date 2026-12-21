export type Lang = 'ko' | 'km' | 'en';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'ko', label: '한국어' },
  { code: 'km', label: 'ភាសាខ្មែរ' },
  { code: 'en', label: 'English' },
];

const ko = {
  title: '한캄타자연습', firstTime: '처음 왔어요', returning: '다시 왔어요', guest: '게스트로 시작',
  home: '홈', settings: '설정', practice: '타자 연습', games: '게임', ranking: '랭킹', records: '내 기록',
  name: '이름', className: '반', avatar: '아바타', pin: '숫자 4자리 PIN', signup: '가입하기', login: '들어가기',
  score: '점수', time: '시간', combo: '콤보', correct: '정답', wrong: '틀렸어요', start: '시작', again: '다시 하기',
  typeWord: '단어를 입력하세요', chooseWord: '맞는 단어를 고르세요', result: '결과', loading: '불러오는 중…',
  noRanking: '아직 기록이 없어요', demoNotice: '서버 연결 전이라 예시 기록을 보여줍니다',
  sound: '소리', fontSize: '글자 크기', showHands: '손 안내 표시', language: '언어', logout: '로그아웃',
  mission: '오늘의 미션', coins: '코인', level: '레벨', searchName: '이름 검색', back: '뒤로',
  position: '자리 연습', word: '낱말 연습', shortText: '짧은 글', longText: '긴 글', anthem: '국가·애국가',
};
export type Dict = typeof ko;
const km: Dict = {
  title: 'ហាត់វាយអក្សរ', firstTime: 'មកលើកដំបូង', returning: 'មកម្តងទៀត', guest: 'ចាប់ផ្តើមជាភ្ញៀវ',
  home: 'ទំព័រដើម', settings: 'ការកំណត់', practice: 'ហាត់វាយ', games: 'ហ្គេម', ranking: 'ចំណាត់ថ្នាក់', records: 'កំណត់ត្រារបស់ខ្ញុំ',
  name: 'ឈ្មោះ', className: 'ថ្នាក់', avatar: 'រូបតំណាង', pin: 'លេខសម្ងាត់ ៤ ខ្ទង់', signup: 'ចុះឈ្មោះ', login: 'ចូល',
  score: 'ពិន្ទុ', time: 'ពេលវេលា', combo: 'បន្តបន្ទាប់', correct: 'ត្រូវហើយ', wrong: 'ខុសហើយ', start: 'ចាប់ផ្តើម', again: 'លេងម្តងទៀត',
  typeWord: 'វាយពាក្យនេះ', chooseWord: 'ជ្រើសពាក្យដែលត្រូវ', result: 'លទ្ធផល', loading: 'កំពុងផ្ទុក…',
  noRanking: 'មិនទាន់មានកំណត់ត្រាទេ', demoNotice: 'បង្ហាញកំណត់ត្រាឧទាហរណ៍មុនភ្ជាប់ម៉ាស៊ីនមេ',
  sound: 'សំឡេង', fontSize: 'ទំហំអក្សរ', showHands: 'បង្ហាញដៃណែនាំ', language: 'ភាសា', logout: 'ចាកចេញ',
  mission: 'បេសកកម្មថ្ងៃនេះ', coins: 'កាក់', level: 'កម្រិត', searchName: 'ស្វែងរកឈ្មោះ', back: 'ថយក្រោយ',
  position: 'ហាត់ទីតាំង', word: 'ហាត់ពាក្យ', shortText: 'អត្ថបទខ្លី', longText: 'អត្ថបទវែង', anthem: 'ចម្រៀងជាតិ',
};
const en: Dict = {
  title: 'HanCam Typing', firstTime: 'First time here', returning: 'I have been here', guest: 'Start as guest',
  home: 'Home', settings: 'Settings', practice: 'Typing practice', games: 'Games', ranking: 'Ranking', records: 'My records',
  name: 'Name', className: 'Class', avatar: 'Avatar', pin: '4-digit PIN', signup: 'Sign up', login: 'Enter',
  score: 'Score', time: 'Time', combo: 'Combo', correct: 'Correct!', wrong: 'Try again', start: 'Start', again: 'Play again',
  typeWord: 'Type the word', chooseWord: 'Choose the right word', result: 'Result', loading: 'Loading…',
  noRanking: 'No records yet', demoNotice: 'Showing sample records until the server is connected',
  sound: 'Sound', fontSize: 'Font size', showHands: 'Show hand guide', language: 'Language', logout: 'Log out',
  mission: "Today's mission", coins: 'Coins', level: 'Level', searchName: 'Search name', back: 'Back',
  position: 'Key position', word: 'Words', shortText: 'Short text', longText: 'Long text', anthem: 'Anthems',
};
export const DICTS: Record<Lang, Dict> = { ko, km, en };
